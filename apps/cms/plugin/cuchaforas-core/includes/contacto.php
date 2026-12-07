<?php
/**
 * Formulario de contacto (`POST /cuchaforas/v1/contacto`).
 *
 * @package Cuchaforas_Core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registra la ruta del formulario de contacto.
 */
function cuchaforas_register_contacto_route() {
	register_rest_route(
		'cuchaforas/v1',
		'/contacto',
		array(
			'methods'             => 'POST',
			'callback'            => 'cuchaforas_rest_contacto',
			'permission_callback' => '__return_true',
			'args'                => array(
				'nombre'         => array(
					'type'              => 'string',
					'default'           => '',
					'sanitize_callback' => 'sanitize_text_field',
				),
				'email'          => array(
					'type'              => 'string',
					'default'           => '',
					'sanitize_callback' => 'sanitize_email',
				),
				'mensaje'        => array(
					'type'              => 'string',
					'default'           => '',
					'sanitize_callback' => 'sanitize_textarea_field',
				),
				'hcaptcha_token' => array(
					'type'              => 'string',
					'default'           => '',
					'sanitize_callback' => 'sanitize_text_field',
				),
				'website'        => array(
					'type'              => 'string',
					'default'           => '',
					'sanitize_callback' => 'sanitize_text_field',
				),
			),
		)
	);
}
add_action( 'rest_api_init', 'cuchaforas_register_contacto_route' );

/**
 * Mensaje de éxito del formulario.
 *
 * @return string
 */
function cuchaforas_contacto_success_message() {
	return __( 'Mensaje enviado correctamente. Te responderemos pronto.', 'cuchaforas-core' );
}

/**
 * IP del cliente para el rate limit y hCaptcha.
 *
 * @return string
 */
function cuchaforas_contacto_client_ip() {
	return isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
}

/**
 * Rate limit: 5 peticiones por IP por minuto (ventana fija).
 *
 * @return bool True si se superó el límite.
 */
function cuchaforas_contacto_rate_limited() {
	$ip = cuchaforas_contacto_client_ip();

	if ( '' === $ip ) {
		return false;
	}

	$key  = 'cuchaforas_contacto_rl_' . md5( $ip );
	$now  = time();
	$data = get_transient( $key );

	if ( ! is_array( $data ) || ! isset( $data['reset'], $data['count'] ) || $now > (int) $data['reset'] ) {
		$data = array(
			'count' => 0,
			'reset' => $now + MINUTE_IN_SECONDS,
		);
	}

	if ( (int) $data['count'] >= 5 ) {
		return true;
	}

	++$data['count'];
	set_transient( $key, $data, max( 1, (int) $data['reset'] - $now ) );

	return false;
}

/**
 * Verifica el token de hCaptcha contra el servidor.
 *
 * @param string $token Token del cliente.
 * @return bool
 */
function cuchaforas_verify_hcaptcha( $token ) {
	/**
	 * Permite sustituir la verificación en pruebas.
	 *
	 * @param bool|null $override Resultado previo.
	 * @param string    $token    Token recibido.
	 */
	$override = apply_filters( 'cuchaforas_contacto_verify_hcaptcha', null, $token );
	if ( null !== $override ) {
		return (bool) $override;
	}

	$secret = defined( 'CUCHAFORAS_HCAPTCHA_SECRET' ) ? (string) CUCHAFORAS_HCAPTCHA_SECRET : '';

	if ( '' === $secret || '' === $token ) {
		return false;
	}

	$body = array(
		'secret'   => $secret,
		'response' => $token,
	);

	$ip = cuchaforas_contacto_client_ip();
	if ( '' !== $ip ) {
		$body['remoteip'] = $ip;
	}

	$response = wp_remote_post(
		'https://hcaptcha.com/siteverify',
		array(
			'timeout' => 10,
			'body'    => $body,
		)
	);

	if ( is_wp_error( $response ) ) {
		return false;
	}

	$data = json_decode( wp_remote_retrieve_body( $response ), true );

	return is_array( $data ) && ! empty( $data['success'] );
}

/**
 * Envía el correo de contacto.
 *
 * @param string $nombre  Nombre.
 * @param string $email   Email.
 * @param string $mensaje Mensaje.
 * @return bool
 */
function cuchaforas_send_contact_email( $nombre, $email, $mensaje ) {
	$to = defined( 'CUCHAFORAS_CONTACT_EMAIL' ) ? (string) CUCHAFORAS_CONTACT_EMAIL : (string) get_option( 'admin_email' );

	if ( ! is_email( $to ) ) {
		$to = (string) get_option( 'admin_email' );
	}

	$subject = sprintf(
		/* translators: %s: nombre de quien escribe. */
		__( '[Cuchaforas] Nuevo mensaje de %s', 'cuchaforas-core' ),
		$nombre
	);

	$body = sprintf(
		"Has recibido un nuevo mensaje desde el formulario de contacto de Cuchaforas.\n\nNombre: %s\nEmail: %s\n\nMensaje:\n%s\n",
		$nombre,
		$email,
		$mensaje
	);

	$headers = array(
		'Content-Type: text/plain; charset=UTF-8',
		sprintf( 'Reply-To: %s <%s>', $nombre, $email ),
	);

	if ( defined( 'CUCHAFORAS_CONTACT_FROM' ) && is_email( CUCHAFORAS_CONTACT_FROM ) ) {
		$headers[] = 'From: Cuchaforas <' . CUCHAFORAS_CONTACT_FROM . '>';
	}

	return (bool) wp_mail( $to, $subject, $body, $headers );
}

/**
 * Procesa el formulario de contacto.
 *
 * Orden: honeypot → rate limit → validación → hCaptcha → envío.
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function cuchaforas_rest_contacto( WP_REST_Request $request ) {
	// Honeypot: si el campo oculto viene con contenido, es un bot. Se responde
	// OK sin enviar nada para no dar señales.
	if ( '' !== trim( (string) $request->get_param( 'website' ) ) ) {
		return rest_ensure_response(
			array(
				'success' => true,
				'message' => cuchaforas_contacto_success_message(),
			)
		);
	}

	if ( cuchaforas_contacto_rate_limited() ) {
		return new WP_Error(
			'rate_limited',
			__( 'Demasiados intentos. Espera un minuto e inténtalo de nuevo.', 'cuchaforas-core' ),
			array( 'status' => 429 )
		);
	}

	$nombre  = trim( (string) $request->get_param( 'nombre' ) );
	$email   = trim( (string) $request->get_param( 'email' ) );
	$mensaje = trim( (string) $request->get_param( 'mensaje' ) );

	if ( '' === $nombre || '' === $mensaje || ! is_email( $email ) ) {
		return new WP_Error(
			'validation_failed',
			__( 'Revisa los campos: nombre, email y mensaje son obligatorios.', 'cuchaforas-core' ),
			array( 'status' => 400 )
		);
	}

	if ( ! cuchaforas_verify_hcaptcha( (string) $request->get_param( 'hcaptcha_token' ) ) ) {
		return new WP_Error(
			'hcaptcha_invalido',
			__( 'Verificación de seguridad fallida. Inténtalo de nuevo.', 'cuchaforas-core' ),
			array( 'status' => 400 )
		);
	}

	if ( ! cuchaforas_send_contact_email( $nombre, $email, $mensaje ) ) {
		return new WP_Error(
			'error_envio',
			__( 'No pudimos enviar el mensaje. Inténtalo de nuevo más tarde.', 'cuchaforas-core' ),
			array( 'status' => 500 )
		);
	}

	return rest_ensure_response(
		array(
			'success' => true,
			'message' => cuchaforas_contacto_success_message(),
		)
	);
}

/**
 * Evita el caché en la respuesta del formulario.
 *
 * @param WP_REST_Response $response Respuesta.
 * @param WP_REST_Server   $server   Server.
 * @param WP_REST_Request  $request  Request.
 * @return WP_REST_Response
 */
function cuchaforas_contacto_no_store( $response, $server, $request ) {
	unset( $server );

	if ( 0 === strpos( (string) $request->get_route(), '/cuchaforas/v1/contacto' ) ) {
		$response->header( 'Cache-Control', 'no-store' );
	}

	return $response;
}
add_filter( 'rest_post_dispatch', 'cuchaforas_contacto_no_store', 10, 3 );
