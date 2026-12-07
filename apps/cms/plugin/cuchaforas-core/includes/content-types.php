<?php
/**
 * Tipos de contenido del CMS.
 *
 * @package Cuchaforas_Core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registra el CPT `artesana`.
 *
 * El título nativo (`post_title`) es el nombre público de la artesana y es lo
 * que el frontend lee como `title.rendered`.
 */
function cuchaforas_register_post_types() {
	register_post_type(
		'artesana',
		array(
			'labels'             => array(
				'name'               => __( 'Artesanas', 'cuchaforas-core' ),
				'singular_name'      => __( 'Artesana', 'cuchaforas-core' ),
				'menu_name'          => __( 'Artesanas', 'cuchaforas-core' ),
				'add_new'            => __( 'Añadir artesana', 'cuchaforas-core' ),
				'add_new_item'       => __( 'Añadir artesana', 'cuchaforas-core' ),
				'edit_item'          => __( 'Editar artesana', 'cuchaforas-core' ),
				'new_item'           => __( 'Nueva artesana', 'cuchaforas-core' ),
				'view_item'          => __( 'Ver artesana', 'cuchaforas-core' ),
				'search_items'       => __( 'Buscar artesanas', 'cuchaforas-core' ),
				'not_found'          => __( 'No se encontraron artesanas', 'cuchaforas-core' ),
				'not_found_in_trash' => __( 'No hay artesanas en la papelera', 'cuchaforas-core' ),
				'all_items'          => __( 'Todas las artesanas', 'cuchaforas-core' ),
			),
			'description'        => __( 'Fichas de las artesanas del proyecto Cuchaforas.', 'cuchaforas-core' ),
			'public'             => false,
			'show_ui'            => true,
			'show_in_menu'       => true,
			// Requerido por el editor de bloques. El acceso anónimo a wp/v2 se
			// restringe en hardening (Fase 3).
			'show_in_rest'       => true,
			'supports'           => array( 'title', 'editor', 'thumbnail', 'revisions' ),
			'menu_icon'          => 'dashicons-art',
			'menu_position'      => 20,
			'map_meta_cap'       => true,
			'hierarchical'       => false,
			'has_archive'        => false,
			'rewrite'            => false,
			'query_var'          => false,
			'capability_type'    => 'post',
		)
	);
}
