<?php
/**
 * Configuración SMTP para `wp_mail()`.
 *
 * WordPress usa PHPMailer. Si las constantes SMTP están definidas, este módulo
 * configura el transporte para que el formulario de contacto no dependa de
 * `mail()` ni de un plugin externo.
 *
 * @package Cuchaforas_Core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Indica si hay credenciales SMTP configuradas.
 *
 * @return bool
 */
function cuchaforas_smtp_is_configured() {
	return defined( 'CUCHAFORAS_SMTP_HOST' )
		&& defined( 'CUCHAFORAS_SMTP_USER' )
		&& defined( 'CUCHAFORAS_SMTP_PASS' )
		&& '' !== (string) CUCHAFORAS_SMTP_HOST
		&& '' !== (string) CUCHAFORAS_SMTP_USER
		&& '' !== (string) CUCHAFORAS_SMTP_PASS;
}

/**
 * Configura PHPMailer con el SMTP del hosting.
 *
 * @param PHPMailer\PHPMailer\PHPMailer $phpmailer Instancia de PHPMailer.
 * @return void
 */
function cuchaforas_configure_smtp( $phpmailer ) {
	if ( defined( 'CUCHAFORAS_SMTP_DISABLED' ) && CUCHAFORAS_SMTP_DISABLED ) {
		return;
	}

	if ( ! cuchaforas_smtp_is_configured() ) {
		return;
	}

	$host   = (string) CUCHAFORAS_SMTP_HOST;
	$port   = defined( 'CUCHAFORAS_SMTP_PORT' ) ? (int) CUCHAFORAS_SMTP_PORT : 465;
	$user   = (string) CUCHAFORAS_SMTP_USER;
	$pass   = (string) CUCHAFORAS_SMTP_PASS;
	$secure = defined( 'CUCHAFORAS_SMTP_SECURE' )
		? (string) CUCHAFORAS_SMTP_SECURE
		: 'ssl';

	if ( ! in_array( $secure, array( 'ssl', 'tls' ), true ) ) {
		$secure = 'ssl';
	}

	$phpmailer->isSMTP();
	$phpmailer->Host       = $host;
	$phpmailer->Port       = $port;
	$phpmailer->SMTPAuth   = true;
	$phpmailer->Username   = $user;
	$phpmailer->Password   = $pass;
	$phpmailer->SMTPSecure = $secure;
	$phpmailer->Timeout    = 15;

	if ( defined( 'CUCHAFORAS_CONTACT_FROM' ) && is_email( CUCHAFORAS_CONTACT_FROM ) ) {
		$phpmailer->Sender = (string) CUCHAFORAS_CONTACT_FROM;
	}
}
add_action( 'phpmailer_init', 'cuchaforas_configure_smtp' );

/**
 * Fuerza el remitente del sitio.
 *
 * @param string $email Email por defecto.
 * @return string
 */
function cuchaforas_mail_from( $email ) {
	if ( defined( 'CUCHAFORAS_CONTACT_FROM' ) && is_email( CUCHAFORAS_CONTACT_FROM ) ) {
		return (string) CUCHAFORAS_CONTACT_FROM;
	}

	return $email;
}
add_filter( 'wp_mail_from', 'cuchaforas_mail_from' );

/**
 * Nombre visible del remitente.
 *
 * @param string $name Nombre por defecto.
 * @return string
 */
function cuchaforas_mail_from_name( $name ) {
	unset( $name );

	return 'Cucháforas';
}
add_filter( 'wp_mail_from_name', 'cuchaforas_mail_from_name' );

/**
 * Registra fallos de envío sin exponer credenciales.
 *
 * @param WP_Error $error Error de `wp_mail`.
 * @return void
 */
function cuchaforas_log_mail_failure( $error ) {
	if ( is_wp_error( $error ) ) {
		error_log( '[cuchaforas-mail] ' . $error->get_error_message() );
	}
}
add_action( 'wp_mail_failed', 'cuchaforas_log_mail_failure' );
