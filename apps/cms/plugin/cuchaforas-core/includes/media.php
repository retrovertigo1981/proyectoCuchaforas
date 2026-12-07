<?php
/**
 * Serialización de medios.
 *
 * @package Cuchaforas_Core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Normaliza un valor de campo imagen a un ID de adjunto.
 *
 * @param mixed $value Valor de SCF.
 * @return int
 */
function cuchaforas_image_id( $value ) {
	if ( is_numeric( $value ) ) {
		return (int) $value;
	}

	if ( is_array( $value ) && isset( $value['ID'] ) ) {
		return (int) $value['ID'];
	}

	if ( is_array( $value ) && isset( $value['id'] ) ) {
		return (int) $value['id'];
	}

	return 0;
}

/**
 * Devuelve la URL pública de un campo imagen.
 *
 * El contrato del frontend espera un string; si el adjunto no existe se
 * devuelve una cadena vacía para no romper el `filter(Boolean)` del cliente.
 * Acepta ID, array de SCF o URL ya resuelta.
 *
 * @param mixed  $value Valor de SCF.
 * @param string $size  Tamaño de WordPress.
 * @return string
 */
function cuchaforas_image_url( $value, $size = 'full' ) {
	if ( is_string( $value ) && '' !== $value && ! is_numeric( $value ) ) {
		return $value;
	}

	$id = cuchaforas_image_id( $value );

	if ( $id <= 0 ) {
		return '';
	}

	$url = wp_get_attachment_image_url( $id, $size );

	return $url ? $url : '';
}
