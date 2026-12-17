<?php
/**
 * API REST propia de Cuchaforas (`/wp-json/cuchaforas/v1`).
 *
 * @package Cuchaforas_Core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registra las rutas públicas de lectura.
 */
function cuchaforas_register_rest_routes() {
	register_rest_route(
		'cuchaforas/v1',
		'/ping',
		array(
			'methods'             => 'GET',
			'callback'            => 'cuchaforas_rest_ping',
			'permission_callback' => '__return_true',
		)
	);

	register_rest_route(
		'cuchaforas/v1',
		'/artesanas',
		array(
			'methods'             => 'GET',
			'callback'            => 'cuchaforas_rest_artesanas',
			'permission_callback' => '__return_true',
			'args'                => array(
				'page'     => array(
					'type'              => 'integer',
					'default'           => 1,
					'minimum'           => 1,
					'sanitize_callback' => 'absint',
				),
				'per_page' => array(
					'type'              => 'integer',
					'default'           => 100,
					'minimum'           => 1,
					'maximum'           => 100,
					'sanitize_callback' => 'absint',
				),
				'orderby'  => array(
					'type'    => 'string',
					'default' => 'title',
					'enum'    => array( 'title', 'date' ),
				),
				'order'    => array(
					'type'    => 'string',
					'default' => 'asc',
					'enum'    => array( 'asc', 'desc' ),
				),
			),
		)
	);

	register_rest_route(
		'cuchaforas/v1',
		'/artesanas/(?P<id>[\d]+)',
		array(
			'methods'             => 'GET',
			'callback'            => 'cuchaforas_rest_artesana',
			'permission_callback' => '__return_true',
			'args'                => array(
				'id' => array(
					'type'              => 'integer',
					'required'          => true,
					'sanitize_callback' => 'absint',
				),
			),
		)
	);

	register_rest_route(
		'cuchaforas/v1',
		'/artesanas/(?P<slug>[a-z0-9-]+)',
		array(
			'methods'             => 'GET',
			'callback'            => 'cuchaforas_rest_artesana_by_slug',
			'permission_callback' => '__return_true',
			'args'                => array(
				'slug' => array(
					'type'              => 'string',
					'required'          => true,
					'sanitize_callback' => 'sanitize_title',
				),
			),
		)
	);
}

/**
 * Ping de salud.
 *
 * @return WP_REST_Response
 */
function cuchaforas_rest_ping() {
	$response = rest_ensure_response(
		array(
			'ok'      => true,
			'plugin'  => 'cuchaforas-core',
			'version' => CUCHAFORAS_CORE_VERSION,
			'time'    => gmdate( 'c' ),
		)
	);
	$response->header( 'Cache-Control', 'no-store' );

	return $response;
}

/**
 * Listado paginado de artesanas.
 *
 * Devuelve un array plano (sin sobre `{ data, meta }`) para conservar la forma
 * que ya consume el frontend. Una página fuera de rango devuelve `400`, igual
 * que `wp/v2`, para que el bucle de paginación del cliente termine.
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function cuchaforas_rest_artesanas( WP_REST_Request $request ) {
	$page     = max( 1, (int) $request->get_param( 'page' ) );
	$per_page = (int) $request->get_param( 'per_page' );
	$per_page = $per_page > 0 ? min( 100, $per_page ) : 100;

	$orderby = (string) $request->get_param( 'orderby' );
	$orderby = in_array( $orderby, array( 'title', 'date' ), true ) ? $orderby : 'title';
	$order   = 'desc' === strtolower( (string) $request->get_param( 'order' ) ) ? 'DESC' : 'ASC';

	$query = new WP_Query(
		array(
			'post_type'           => 'artesana',
			'post_status'         => 'publish',
			'paged'               => $page,
			'posts_per_page'      => $per_page,
			'orderby'             => $orderby,
			'order'               => $order,
			'ignore_sticky_posts' => true,
		)
	);

	if ( $page > 1 && $page > (int) $query->max_num_pages ) {
		return new WP_Error(
			'rest_post_invalid_page_number',
			__( 'La página solicitada no existe.', 'cuchaforas-core' ),
			array( 'status' => 400 )
		);
	}

	$data = array_map( 'cuchaforas_serialize_artesana', $query->posts );

	$response = rest_ensure_response( $data );
	$response->header( 'X-WP-Total', (string) (int) $query->found_posts );
	$response->header( 'X-WP-TotalPages', (string) (int) $query->max_num_pages );
	$response->header( 'Cache-Control', 'public, max-age=60' );

	return $response;
}

/**
 * Detalle de una artesana por ID.
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function cuchaforas_rest_artesana( WP_REST_Request $request ) {
	$id   = (int) $request->get_param( 'id' );
	$post = get_post( $id );

	if ( ! $post || 'artesana' !== $post->post_type || 'publish' !== $post->post_status ) {
		return new WP_Error(
			'artesana_not_found',
			__( 'La artesana solicitada no existe o no está publicada.', 'cuchaforas-core' ),
			array( 'status' => 404 )
		);
	}

	$response = rest_ensure_response( cuchaforas_serialize_artesana( $post ) );
	$response->header( 'Cache-Control', 'public, max-age=120' );

	return $response;
}

/**
 * Detalle de una artesana por slug (URL amigable).
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response|WP_Error
 */
function cuchaforas_rest_artesana_by_slug( WP_REST_Request $request ) {
	$slug  = (string) $request->get_param( 'slug' );
	$query = new WP_Query(
		array(
			'post_type'           => 'artesana',
			'post_status'         => 'publish',
			'name'                => $slug,
			'posts_per_page'      => 1,
			'no_found_rows'       => true,
			'ignore_sticky_posts' => true,
		)
	);
	$post  = isset( $query->posts[0] ) ? $query->posts[0] : null;

	if ( ! $post ) {
		return new WP_Error(
			'artesana_not_found',
			__( 'La artesana solicitada no existe o no está publicada.', 'cuchaforas-core' ),
			array( 'status' => 404 )
		);
	}

	$response = rest_ensure_response( cuchaforas_serialize_artesana( $post ) );
	$response->header( 'Cache-Control', 'public, max-age=120' );

	return $response;
}

/**
 * CORS para el frontend, solo en el namespace propio.
 *
 * Los GET públicos usan `*` (sin credenciales) para evitar el problema de
 * variantes cacheadas por CDN. Los POST/OPTIONS usan una lista de orígenes.
 *
 * @param bool             $served  Servido.
 * @param WP_HTTP_Response $result  Resultado.
 * @param WP_REST_Request  $request Request.
 * @param WP_REST_Server   $server  Server.
 * @return bool
 */
function cuchaforas_rest_cors_headers( $served, $result, $request, $server ) {
	unset( $result, $server );

	$route = (string) $request->get_route();

	if ( 0 !== strpos( $route, '/cuchaforas/v1' ) ) {
		return $served;
	}

	$method = strtoupper( (string) $request->get_method() );

	if ( 'GET' === $method ) {
		header_remove( 'Access-Control-Allow-Origin' );
		header_remove( 'Access-Control-Allow-Credentials' );
		header( 'Access-Control-Allow-Origin: *' );
		header( 'Access-Control-Allow-Methods: GET, OPTIONS' );
		header( 'Access-Control-Allow-Headers: Content-Type, Authorization' );

		return $served;
	}

	header_remove( 'Access-Control-Allow-Origin' );
	header_remove( 'Access-Control-Allow-Credentials' );

	$origin   = isset( $_SERVER['HTTP_ORIGIN'] ) ? esc_url_raw( wp_unslash( $_SERVER['HTTP_ORIGIN'] ) ) : '';
	$allowed  = array(
		'https://cuchaforas.cl',
		'https://www.cuchaforas.cl',
		'https://proyectocuchaforas.cl',
	);
	$is_local = $origin && preg_match( '#^http://(localhost|127\.0\.0\.1)(:\d+)?$#', $origin );

	if ( $origin && ( $is_local || in_array( $origin, $allowed, true ) ) ) {
		header( 'Access-Control-Allow-Origin: ' . $origin );
		header( 'Vary: Origin' );
		header( 'Access-Control-Allow-Methods: GET, POST, OPTIONS' );
		header( 'Access-Control-Allow-Headers: Content-Type, Authorization' );
		header( 'Access-Control-Max-Age: 86400' );
	}

	return $served;
}
add_filter( 'rest_pre_serve_request', 'cuchaforas_rest_cors_headers', 99, 4 );
