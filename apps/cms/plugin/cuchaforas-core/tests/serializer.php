<?php
/**
 * Test unitario del serializador de artesanas.
 *
 * Ejecuta sin WordPress real: define ABSPATH y stubs mínimos de las funciones
 * que usa el serializador. Se corre con `php tests/serializer.php`.
 *
 * @package Cuchaforas_Core
 */

define( 'ABSPATH', __DIR__ . '/' );

function add_filter() {}
function add_action() {}
function __( $text, $domain = null ) {
	unset( $domain );
	return $text;
}

/**
 * Almacén de campos de prueba.
 */
$GLOBALS['cuchaforas_test_fields'] = array();

function get_field( $name, $post_id ) {
	unset( $post_id );
	return $GLOBALS['cuchaforas_test_fields'][ $name ] ?? null;
}

function get_post_meta( $post_id, $key = '', $single = false ) {
	unset( $post_id, $single );
	return $GLOBALS['cuchaforas_test_fields'][ $key ] ?? '';
}

function get_the_title( $post ) {
	return $post->post_title;
}

function get_post_time( $format, $gmt, $post ) {
	unset( $format, $gmt );
	return $post->post_date_gmt;
}

function get_post_modified_time( $format, $gmt, $post ) {
	unset( $format, $gmt );
	return $post->post_modified_gmt;
}

function wp_get_attachment_image_url( $id, $size = 'full' ) {
	unset( $size );
	return (int) $id > 0 ? 'https://api.test/uploads/' . (int) $id . '.jpg' : false;
}

require_once dirname( __DIR__ ) . '/includes/media.php';
require_once dirname( __DIR__ ) . '/includes/serializers.php';

/**
 * Falla el test con un mensaje.
 *
 * @param string $message Mensaje.
 */
function cuchaforas_test_fail( $message ) {
	throw new RuntimeException( $message );
}

$post = (object) array(
	'ID'                => 12,
	'post_name'         => 'rosa-painequeo',
	'post_title'        => 'Rosa Painequeo',
	'post_date_gmt'     => '2026-12-03T20:54:36+00:00',
	'post_modified_gmt' => '2026-12-03T21:00:00+00:00',
);

// 1. Serialización con datos completos.
$GLOBALS['cuchaforas_test_fields'] = array(
	'email'                    => 'rosa@example.com',
	'region'                   => 'Región de La Araucanía',
	'comuna'                   => 'Temuco',
	'telefono'                 => '+56 9 1234 5678',
	'disciplina'               => 'Textil',
	'historia_y_vivencia'      => 'Historia de Rosa',
	'motivacion_participacion' => 'Motivación de Rosa',
	'imagen_de_perfil'         => 5,
	'imagenes_trabajo_1'       => '5',
	'imagenes_trabajo_2'       => 0,
);

$data = cuchaforas_serialize_artesana( $post );

if ( 12 !== $data['id'] ) {
	cuchaforas_test_fail( 'El id no se serializó como entero.' );
}

if ( 'rosa-painequeo' !== $data['slug'] ) {
	cuchaforas_test_fail( 'El slug no coincide.' );
}

if ( 'Rosa Painequeo' !== $data['title']['rendered'] ) {
	cuchaforas_test_fail( 'El título no se serializó en title.rendered.' );
}

$expected_keys = array(
	'email',
	'region',
	'comuna',
	'telefono',
	'disciplina',
	'historia_y_vivencia',
	'motivacion_participacion',
	'imagen_de_perfil',
	'imagenes_trabajo_1',
	'imagenes_trabajo_2',
);

if ( array_keys( $data['acf'] ) !== $expected_keys ) {
	cuchaforas_test_fail( 'Las claves de acf no coinciden con el contrato.' );
}

if ( 'rosa@example.com' !== $data['acf']['email'] ) {
	cuchaforas_test_fail( 'El email no se conservó.' );
}

if ( 'https://api.test/uploads/5.jpg' !== $data['acf']['imagen_de_perfil'] ) {
	cuchaforas_test_fail( 'La imagen de perfil no se resolvió a URL.' );
}

if ( 'https://api.test/uploads/5.jpg' !== $data['acf']['imagenes_trabajo_1'] ) {
	cuchaforas_test_fail( 'La imagen de trabajo (ID string) no se resolvió a URL.' );
}

if ( '' !== $data['acf']['imagenes_trabajo_2'] ) {
	cuchaforas_test_fail( 'La imagen ausente debe serializarse como cadena vacía.' );
}

// 2. Serialización sin campos: todas las claves presentes y vacías.
$GLOBALS['cuchaforas_test_fields'] = array();
$empty = cuchaforas_serialize_artesana( $post );

if ( array_keys( $empty['acf'] ) !== $expected_keys ) {
	cuchaforas_test_fail( 'Las claves de acf deben existir aunque no haya datos.' );
}

if ( '' !== $empty['acf']['email'] || '' !== $empty['acf']['imagen_de_perfil'] ) {
	cuchaforas_test_fail( 'Los campos vacíos deben serializarse como cadena vacía.' );
}

// 3. Helpers de imagen.
if ( 'https://api.test/uploads/5.jpg' !== cuchaforas_image_url( 5 ) ) {
	cuchaforas_test_fail( 'cuchaforas_image_url no resolvió un ID entero.' );
}

if ( 'https://api.test/uploads/5.jpg' !== cuchaforas_image_url( array( 'ID' => 5 ) ) ) {
	cuchaforas_test_fail( 'cuchaforas_image_url no resolvió un array de SCF.' );
}

if ( 'https://example.com/foto.jpg' !== cuchaforas_image_url( 'https://example.com/foto.jpg' ) ) {
	cuchaforas_test_fail( 'cuchaforas_image_url no conservó una URL ya resuelta.' );
}

if ( '' !== cuchaforas_image_url( 0 ) ) {
	cuchaforas_test_fail( 'cuchaforas_image_url debe devolver vacío para 0.' );
}

echo "Serializador de artesanas: OK\n";
