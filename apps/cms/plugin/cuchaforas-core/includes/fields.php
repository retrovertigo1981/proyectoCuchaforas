<?php
/**
 * Grupos de campos editoriales (Secure Custom Fields).
 *
 * Los nombres de los campos (`name`) son parte del contrato con el frontend:
 * no deben renombrarse sin actualizar `specs/02-contrato-api.md`.
 *
 * @package Cuchaforas_Core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Guarda los grupos SCF en el plugin, no en el tema.
 *
 * @param string $path Ruta actual.
 * @return string
 */
function cuchaforas_scf_json_save_point( $path ) {
	unset( $path );
	return CUCHAFORAS_CORE_PATH . 'acf-json';
}
add_filter( 'acf/settings/save_json', 'cuchaforas_scf_json_save_point' );

/**
 * Agrega la ruta del plugin a las rutas de carga de SCF.
 *
 * @param array $paths Rutas.
 * @return array
 */
function cuchaforas_scf_json_load_point( $paths ) {
	$paths[] = CUCHAFORAS_CORE_PATH . 'acf-json';
	return $paths;
}
add_filter( 'acf/settings/load_json', 'cuchaforas_scf_json_load_point' );

/**
 * Registra los grupos de campos locales.
 */
function cuchaforas_register_field_groups() {
	if ( ! function_exists( 'acf_add_local_field_group' ) ) {
		return;
	}

	cuchaforas_register_artesana_fields();
}

/**
 * Grupo de la artesana: datos de contacto, historia e imágenes.
 *
 * Ningún campo editorial es obligatorio: el flujo permite guardar borradores y
 * publicar fichas incompletas. Solo el título nativo (`post_title`) es
 * necesario para que la ficha aparezca en el frontend.
 *
 * Las imágenes se guardan como ID del adjunto (`return_format: id`). El
 * serializador de la Fase 3 las convierte a URL para conservar la forma que
 * ya consume el frontend (`acf.imagen_de_perfil` como string).
 */
function cuchaforas_register_artesana_fields() {
	acf_add_local_field_group(
		array(
			'key'                   => 'group_cuchaforas_artesana',
			'title'                 => __( 'Artesana — Cuchaforas', 'cuchaforas-core' ),
			'fields'                => array(
				array(
					'key'   => 'field_cuchaforas_tab_datos',
					'label' => __( 'Datos', 'cuchaforas-core' ),
					'type'  => 'tab',
				),
				array(
					'key'          => 'field_cuchaforas_email',
					'label'        => __( 'Email', 'cuchaforas-core' ),
					'name'         => 'email',
					'type'         => 'email',
					'required'     => 0,
					'instructions' => __( 'Opcional. Correo de contacto de la artesana.', 'cuchaforas-core' ),
				),
				array(
					'key'          => 'field_cuchaforas_region',
					'label'        => __( 'Región', 'cuchaforas-core' ),
					'name'         => 'region',
					'type'         => 'text',
					'required'     => 0,
					'instructions' => __( 'Opcional. Texto libre, por ejemplo "Región de La Araucanía". El frontend la agrupa en Norte/Central/Sur/Insular/Internacional.', 'cuchaforas-core' ),
				),
				array(
					'key'   => 'field_cuchaforas_comuna',
					'label' => __( 'Comuna', 'cuchaforas-core' ),
					'name'  => 'comuna',
					'type'  => 'text',
				),
				array(
					'key'   => 'field_cuchaforas_telefono',
					'label' => __( 'Teléfono', 'cuchaforas-core' ),
					'name'  => 'telefono',
					'type'  => 'text',
				),
				array(
					'key'          => 'field_cuchaforas_disciplina',
					'label'        => __( 'Disciplina', 'cuchaforas-core' ),
					'name'         => 'disciplina',
					'type'         => 'text',
					'required'     => 0,
					'instructions' => __( 'Opcional. Texto libre, por ejemplo "Textil", "Cerámica" o "Madera". El frontend arma la lista de filtros.', 'cuchaforas-core' ),
				),
				array(
					'key'   => 'field_cuchaforas_tab_historia',
					'label' => __( 'Historia', 'cuchaforas-core' ),
					'type'  => 'tab',
				),
				array(
					'key'   => 'field_cuchaforas_historia_y_vivencia',
					'label' => __( 'Historia y vivencia', 'cuchaforas-core' ),
					'name'  => 'historia_y_vivencia',
					'type'  => 'textarea',
					'rows'  => 6,
				),
				array(
					'key'          => 'field_cuchaforas_motivacion_participacion',
					'label'        => __( 'Motivación de participación', 'cuchaforas-core' ),
					'name'         => 'motivacion_participacion',
					'type'         => 'textarea',
					'rows'         => 6,
					'instructions' => __( 'Se usa como biografía si la historia está vacía.', 'cuchaforas-core' ),
				),
				array(
					'key'   => 'field_cuchaforas_tab_imagenes',
					'label' => __( 'Imágenes', 'cuchaforas-core' ),
					'type'  => 'tab',
				),
				array(
					'key'           => 'field_cuchaforas_imagen_de_perfil',
					'label'         => __( 'Imagen de perfil', 'cuchaforas-core' ),
					'name'          => 'imagen_de_perfil',
					'type'          => 'image',
					'required'      => 0,
					'return_format' => 'id',
					'preview_size'  => 'medium',
					'mime_types'    => 'jpg,jpeg,png,webp',
					'instructions'  => __( 'Opcional. Retrato de la artesana. Si falta, el frontend muestra la inicial del nombre.', 'cuchaforas-core' ),
				),
				array(
					'key'           => 'field_cuchaforas_imagenes_trabajo_1',
					'label'         => __( 'Imagen de trabajo 1', 'cuchaforas-core' ),
					'name'          => 'imagenes_trabajo_1',
					'type'          => 'image',
					'return_format' => 'id',
					'preview_size'  => 'medium',
					'mime_types'    => 'jpg,jpeg,png,webp',
					'instructions'  => __( 'Opcional.', 'cuchaforas-core' ),
				),
				array(
					'key'           => 'field_cuchaforas_imagenes_trabajo_2',
					'label'         => __( 'Imagen de trabajo 2', 'cuchaforas-core' ),
					'name'          => 'imagenes_trabajo_2',
					'type'          => 'image',
					'return_format' => 'id',
					'preview_size'  => 'medium',
					'mime_types'    => 'jpg,jpeg,png,webp',
					'instructions'  => __( 'Opcional.', 'cuchaforas-core' ),
				),
			),
			'location'              => array(
				array(
					array(
						'param'    => 'post_type',
						'operator' => '==',
						'value'    => 'artesana',
					),
				),
			),
			'menu_order'            => 0,
			'position'              => 'normal',
			'style'                 => 'default',
			'label_placement'       => 'top',
			'instruction_placement' => 'label',
			'active'                => true,
			'show_in_rest'          => true,
		)
	);
}
