<?php
/**
 * Endurecimiento básico del CMS headless.
 *
 * @package Cuchaforas_Core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * XML-RPC no se usa en este proyecto.
 */
add_filter( 'xmlrpc_enabled', '__return_false' );
add_filter( 'xmlrpc_methods', '__return_empty_array' );

/**
 * Comentarios y pingbacks cerrados.
 */
add_filter( 'comments_open', '__return_false' );
add_filter( 'pings_open', '__return_false' );

/**
 * Oculta la versión de WordPress y los enlaces de descubrimiento REST.
 */
remove_action( 'wp_head', 'wp_generator' );
remove_action( 'wp_head', 'rest_output_link_wp_head', 10 );
remove_action( 'template_redirect', 'rest_output_link_header', 11 );

/**
 * Quita la enumeración pública de usuarios vía REST.
 *
 * @param array $endpoints Endpoints.
 * @return array
 */
function cuchaforas_remove_public_user_endpoints( $endpoints ) {
	if ( is_user_logged_in() ) {
		return $endpoints;
	}

	unset( $endpoints['/wp/v2/users'] );
	unset( $endpoints['/wp/v2/users/(?P<id>[\d]+)'] );

	return $endpoints;
}
add_filter( 'rest_endpoints', 'cuchaforas_remove_public_user_endpoints' );

/**
 * Restringe `wp/v2` a usuarios autenticados.
 *
 * El frontend solo consume `/cuchaforas/v1`. El admin y Gutenberg siguen
 * usando `/wp/v2` con sesión iniciada.
 *
 * @param WP_Error|mixed $result Resultado previo.
 * @return WP_Error|mixed
 */
function cuchaforas_restrict_rest_api( $result ) {
	if ( $result instanceof WP_Error ) {
		return $result;
	}

	if ( is_user_logged_in() ) {
		return $result;
	}

	$wp    = $GLOBALS['wp'] ?? null;
	$route = ( $wp && isset( $wp->query_vars['rest_route'] ) )
		? (string) $wp->query_vars['rest_route']
		: '';

	if ( 0 === strpos( $route, '/cuchaforas/v1' ) ) {
		return $result;
	}

	return new WP_Error(
		'rest_forbidden',
		__( 'La API REST de WordPress no está disponible públicamente.', 'cuchaforas-core' ),
		array( 'status' => 401 )
	);
}
// Prioridad 101: después de rest_cookie_check_errors() (100), para que
// is_user_logged_in() ya refleje la sesión del admin.
add_filter( 'rest_authentication_errors', 'cuchaforas_restrict_rest_api', 101 );

/**
 * Cabeceras de seguridad para respuestas REST.
 *
 * @param bool             $served  Servido.
 * @param WP_HTTP_Response $result  Resultado.
 * @param WP_REST_Request  $request Request.
 * @param WP_REST_Server   $server  Server.
 * @return bool
 */
function cuchaforas_rest_security_headers( $served, $result, $request, $server ) {
	unset( $result, $server );

	if ( headers_sent() ) {
		return $served;
	}

	header( 'X-Content-Type-Options: nosniff' );
	header( 'X-Frame-Options: DENY' );
	header( 'Referrer-Policy: no-referrer' );
	header( 'Permissions-Policy: camera=(), microphone=(), geolocation=()' );
	header_remove( 'X-Powered-By' );

	if ( is_ssl() ) {
		header( 'Strict-Transport-Security: max-age=31536000' );
	}

	$route = (string) $request->get_route();

	if ( 0 === strpos( $route, '/cuchaforas/v1' ) ) {
		header_remove( 'Link' );
	}

	return $served;
}
add_filter( 'rest_pre_serve_request', 'cuchaforas_rest_security_headers', 98, 4 );

/**
 * Bloquea la enumeración de usuarios por `?author=N`.
 */
function cuchaforas_block_author_enumeration() {
	if ( is_admin() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
		return;
	}

	if ( isset( $_GET['author'] ) ) {
		wp_safe_redirect( home_url( '/' ), 301 );
		exit;
	}
}
add_action( 'init', 'cuchaforas_block_author_enumeration', 1 );

/**
 * Bloquea las vistas públicas de autor.
 */
function cuchaforas_block_author_archives() {
	if ( is_admin() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
		return;
	}

	if ( is_author() ) {
		wp_safe_redirect( home_url( '/' ), 301 );
		exit;
	}
}
add_action( 'template_redirect', 'cuchaforas_block_author_archives' );

/**
 * Cabeceras de seguridad mínimas para respuestas normales.
 */
function cuchaforas_send_security_headers() {
	if ( headers_sent() ) {
		return;
	}

	header( 'X-Content-Type-Options: nosniff' );
	header( 'X-Frame-Options: SAMEORIGIN' );
	header( 'Referrer-Policy: strict-origin-when-cross-origin' );
	header( 'Permissions-Policy: camera=(), microphone=(), geolocation=()' );
	header_remove( 'X-Powered-By' );

	if ( is_ssl() ) {
		header( 'Strict-Transport-Security: max-age=31536000' );
	}
}
add_action( 'send_headers', 'cuchaforas_send_security_headers' );
