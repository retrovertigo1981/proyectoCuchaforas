<?php
/**
 * WP → contrato del frontend.
 *
 * La forma de salida es parte del contrato con el frontend:
 * `{ id, title: { rendered }, acf }` con claves `snake_case` en `acf`.
 *
 * @package Cuchaforas_Core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Lee un campo SCF con respaldo a postmeta si el plugin no está activo.
 *
 * @param string $name    Nombre del campo.
 * @param int    $post_id ID del post.
 * @param mixed  $default Valor por defecto.
 * @return mixed
 */
function cuchaforas_field( $name, $post_id, $default = '' ) {
	if ( function_exists( 'get_field' ) ) {
		$value = get_field( $name, $post_id );
		if ( null === $value || '' === $value || false === $value ) {
			return $default;
		}

		return $value;
	}

	$value = get_post_meta( $post_id, $name, true );
	if ( '' === $value || false === $value ) {
		return $default;
	}

	return $value;
}

/**
 * Devuelve el historial de slugs anteriores de una artesana.
 *
 * @param int $post_id ID del post.
 * @return string[] Slugs anteriores válidos.
 */
function cuchaforas_slug_history( $post_id ) {
	$history = get_post_meta( $post_id, '_cuchaforas_slugs_anteriores', true );

	if ( ! is_array( $history ) ) {
		return array();
	}

	$clean = array_map( 'sanitize_title', array_filter( $history ) );

	return array_values( array_unique( array_filter( $clean ) ) );
}

/**
 * Serializa una artesana a la forma que ya consume el frontend.
 *
 * - `title.rendered` usa el título nativo.
 * - `acf` siempre incluye las 10 claves, para que el filtro del cliente
 *   (`a.acf && a.title.rendered`) no descarte registros válidos.
 * - Las imágenes se devuelven como URL aunque SCF las guarde por ID.
 *
 * @param WP_Post $post Post de tipo artesana.
 * @return array
 */
function cuchaforas_serialize_artesana( $post ) {
	$id = (int) $post->ID;

	return array(
		'id'          => $id,
		'slug'        => $post->post_name,
		'slug_history' => cuchaforas_slug_history( $id ),
		'date'        => get_post_time( 'c', true, $post ),
		'modified'    => get_post_modified_time( 'c', true, $post ),
		'title'    => array(
			'rendered' => get_the_title( $post ),
		),
		'acf'      => array(
			'email'                    => (string) cuchaforas_field( 'email', $id, '' ),
			'region'                   => (string) cuchaforas_field( 'region', $id, '' ),
			'comuna'                   => (string) cuchaforas_field( 'comuna', $id, '' ),
			'telefono'                 => (string) cuchaforas_field( 'telefono', $id, '' ),
			'disciplina'               => (string) cuchaforas_field( 'disciplina', $id, '' ),
			'historia_y_vivencia'      => (string) cuchaforas_field( 'historia_y_vivencia', $id, '' ),
			'motivacion_participacion' => (string) cuchaforas_field( 'motivacion_participacion', $id, '' ),
			'imagen_de_perfil'         => cuchaforas_image_url( cuchaforas_field( 'imagen_de_perfil', $id, 0 ) ),
			'imagenes_trabajo_1'       => cuchaforas_image_url( cuchaforas_field( 'imagenes_trabajo_1', $id, 0 ) ),
			'imagenes_trabajo_2'       => cuchaforas_image_url( cuchaforas_field( 'imagenes_trabajo_2', $id, 0 ) ),
		),
	);
}
