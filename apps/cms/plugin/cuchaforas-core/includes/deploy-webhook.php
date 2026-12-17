<?php
/**
 * Webhook de despliegue y bitácora de slugs de artesanas.
 *
 * Cuando una artesana cambia en el CMS, este módulo avisa a un servicio
 * externo (GitHub Actions / deploy hook) para reconstruir el sitio estático,
 * su sitemap y las redirecciones. Solo se activa si el sitio define:
 *
 *   define( 'CUCHAFORAS_DEPLOY_WEBHOOK_URL', 'https://...' );
 *   define( 'CUCHAFORAS_DEPLOY_WEBHOOK_SECRET', '...' ); // opcional
 *
 * @package Cuchaforas_Core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Indica si el webhook está configurado.
 *
 * @return bool
 */
function cuchaforas_deploy_webhook_enabled() {
	return defined( 'CUCHAFORAS_DEPLOY_WEBHOOK_URL' )
		&& '' !== (string) CUCHAFORAS_DEPLOY_WEBHOOK_URL;
}

/**
 * Guarda el slug anterior cuando una artesana cambia de URL.
 *
 * @param int $post_id ID del post.
 */
function cuchaforas_store_previous_slug( $post_id ) {
	if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
		return;
	}

	$post = get_post( $post_id );

	if ( ! $post || 'artesana' !== $post->post_type ) {
		return;
	}

	$current = (string) $post->post_name;

	if ( '' === $current ) {
		return;
	}

	$last = (string) get_post_meta( $post_id, '_cuchaforas_slug_actual', true );

	if ( '' !== $last && $last !== $current ) {
		$history = get_post_meta( $post_id, '_cuchaforas_slugs_anteriores', true );
		$history = is_array( $history ) ? $history : array();
		$history[] = $last;
		$history   = array_map( 'sanitize_title', array_filter( $history ) );
		$history   = array_values( array_unique( array_filter( $history ) ) );

		update_post_meta( $post_id, '_cuchaforas_slugs_anteriores', $history );
	}

	update_post_meta( $post_id, '_cuchaforas_slug_actual', $current );
}
add_action( 'save_post_artesana', 'cuchaforas_store_previous_slug', 5 );

/**
 * Envía el webhook de despliegue.
 *
 * @param string $event   Evento ocurrido (saved, status:publish, deleted...).
 * @param int    $post_id ID de la artesana.
 */
function cuchaforas_send_deploy_webhook( $event, $post_id ) {
	if ( ! cuchaforas_deploy_webhook_enabled() ) {
		return;
	}

	$post     = get_post( $post_id );
	$data     = array(
		'event'     => (string) $event,
		'post_id'   => (int) $post_id,
		'slug'      => $post ? (string) $post->post_name : '',
		'post_type' => $post ? (string) $post->post_type : '',
		'timestamp' => gmdate( 'c' ),
	);
	// Campos compatibles con GitHub repository_dispatch además de un webhook genérico.
	$payload  = array_merge(
		$data,
		array(
			'event_type'     => 'cms-update',
			'client_payload' => $data,
		)
	);
	$body     = wp_json_encode( $payload );
	$headers  = array( 'Content-Type' => 'application/json' );
	$secret   = defined( 'CUCHAFORAS_DEPLOY_WEBHOOK_SECRET' )
		? (string) CUCHAFORAS_DEPLOY_WEBHOOK_SECRET
		: '';
	$token    = defined( 'CUCHAFORAS_DEPLOY_WEBHOOK_TOKEN' )
		? (string) CUCHAFORAS_DEPLOY_WEBHOOK_TOKEN
		: '';

	if ( '' !== $secret ) {
		$headers['X-Cuchaforas-Signature'] = 'sha256=' . hash_hmac( 'sha256', $body, $secret );
	}

	if ( '' !== $token ) {
		$headers['Authorization'] = 'Bearer ' . $token;
		$headers['Accept']        = 'application/vnd.github+json';
	}

	wp_remote_post(
		(string) CUCHAFORAS_DEPLOY_WEBHOOK_URL,
		array(
			'timeout'  => 5,
			'blocking' => false,
			'headers'  => $headers,
			'body'     => $body,
		)
	);
}

/**
 * Evita enviar más de un webhook por artesana en la misma petición.
 *
 * @param string $event   Evento.
 * @param int    $post_id ID de la artesana.
 */
function cuchaforas_notify_deploy_once( $event, $post_id ) {
	static $notified = array();

	$post_id = (int) $post_id;

	if ( isset( $notified[ $post_id ] ) ) {
		return;
	}

	$notified[ $post_id ] = true;
	cuchaforas_send_deploy_webhook( $event, $post_id );
}

/**
 * Detecta cambios de estado que afectan al sitio publicado.
 *
 * @param string  $new_status Nuevo estado.
 * @param string  $old_status Estado anterior.
 * @param WP_Post $post       Post.
 */
function cuchaforas_deploy_on_status_change( $new_status, $old_status, $post ) {
	if ( ! $post || 'artesana' !== $post->post_type ) {
		return;
	}

	if ( wp_is_post_revision( $post->ID ) || wp_is_post_autosave( $post->ID ) ) {
		return;
	}

	if ( $new_status === $old_status ) {
		return;
	}

	if ( 'publish' !== $new_status && 'publish' !== $old_status ) {
		return;
	}

	cuchaforas_notify_deploy_once( 'status:' . $new_status, $post->ID );
}
add_action( 'transition_post_status', 'cuchaforas_deploy_on_status_change', 10, 3 );

/**
 * Detecta guardados de una artesana publicada.
 *
 * @param int     $post_id ID.
 * @param WP_Post $post    Post.
 */
function cuchaforas_deploy_on_save( $post_id, $post ) {
	if ( ! $post || 'artesana' !== $post->post_type ) {
		return;
	}

	if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
		return;
	}

	if ( 'publish' !== $post->post_status ) {
		return;
	}

	cuchaforas_notify_deploy_once( 'saved', $post_id );
}
add_action( 'save_post_artesana', 'cuchaforas_deploy_on_save', 20, 2 );

/**
 * Detecta eliminaciones definitivas de artesanas publicadas.
 *
 * @param int $post_id ID.
 */
function cuchaforas_deploy_on_delete( $post_id ) {
	$post = get_post( $post_id );

	if ( ! $post || 'artesana' !== $post->post_type ) {
		return;
	}

	if ( 'publish' !== $post->post_status ) {
		return;
	}

	cuchaforas_notify_deploy_once( 'deleted', $post_id );
}
add_action( 'before_delete_post', 'cuchaforas_deploy_on_delete' );
