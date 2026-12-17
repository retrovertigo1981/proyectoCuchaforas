<?php
/**
 * Plugin Name: Cuchaforas Core
 * Plugin URI: https://proyectocuchaforas.cl
 * Description: CMS headless de Cuchaforas: tipos de contenido, campos, API y hardening.
 * Version: 0.2.0
 * Requires at least: 6.5
 * Requires PHP: 8.1
 * Author: Cuchaforas
 * Text Domain: cuchaforas-core
 *
 * @package Cuchaforas_Core
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CUCHAFORAS_CORE_VERSION', '0.2.0' );
define( 'CUCHAFORAS_CORE_PATH', plugin_dir_path( __FILE__ ) );
define( 'CUCHAFORAS_CORE_URL', plugin_dir_url( __FILE__ ) );

require_once CUCHAFORAS_CORE_PATH . 'includes/content-types.php';
require_once CUCHAFORAS_CORE_PATH . 'includes/fields.php';
require_once CUCHAFORAS_CORE_PATH . 'includes/media.php';
require_once CUCHAFORAS_CORE_PATH . 'includes/serializers.php';
require_once CUCHAFORAS_CORE_PATH . 'includes/rest.php';
require_once CUCHAFORAS_CORE_PATH . 'includes/hardening.php';
require_once CUCHAFORAS_CORE_PATH . 'includes/contacto.php';
require_once CUCHAFORAS_CORE_PATH . 'includes/mailer.php';
require_once CUCHAFORAS_CORE_PATH . 'includes/deploy-webhook.php';

/**
 * Aviso si Secure Custom Fields no está activo.
 */
function cuchaforas_scf_notice() {
	if ( function_exists( 'acf_add_local_field_group' ) ) {
		return;
	}

	echo '<div class="notice notice-warning"><p>';
	echo esc_html__( 'Cuchaforas Core necesita Secure Custom Fields activo para mostrar los campos editoriales.', 'cuchaforas-core' );
	echo '</p></div>';
}
add_action( 'admin_notices', 'cuchaforas_scf_notice' );

/**
 * Activación: registra el tipo de contenido y refresca las rewrite rules.
 */
function cuchaforas_activate() {
	cuchaforas_register_post_types();
	flush_rewrite_rules();
}
register_activation_hook( __FILE__, 'cuchaforas_activate' );

/**
 * Desactivación: limpia las rewrite rules.
 */
function cuchaforas_deactivate() {
	flush_rewrite_rules();
}
register_deactivation_hook( __FILE__, 'cuchaforas_deactivate' );

add_action( 'init', 'cuchaforas_register_post_types', 5 );
add_action( 'acf/init', 'cuchaforas_register_field_groups' );
add_action( 'rest_api_init', 'cuchaforas_register_rest_routes' );
