<?php
/**
 * Test unitario de la configuración SMTP.
 *
 * Ejecuta sin WordPress real: define ABSPATH, stubs mínimos y un PHPMailer falso.
 * Se corre con `php tests/mailer.php`.
 *
 * @package Cuchaforas_Core
 */

define( 'ABSPATH', __DIR__ . '/' );

function add_action() {}
function add_filter() {}

function is_email( $email ) {
	return (bool) filter_var( $email, FILTER_VALIDATE_EMAIL );
}

function is_wp_error( $thing ) {
	return false;
}

define( 'CUCHAFORAS_SMTP_HOST', 'smtp.hostinger.com' );
define( 'CUCHAFORAS_SMTP_PORT', 465 );
define( 'CUCHAFORAS_SMTP_USER', 'no-reply@proyectocuchaforas.cl' );
define( 'CUCHAFORAS_SMTP_PASS', 'secreto-de-prueba' );
define( 'CUCHAFORAS_SMTP_SECURE', 'ssl' );
define( 'CUCHAFORAS_CONTACT_FROM', 'no-reply@proyectocuchaforas.cl' );

require_once dirname( __DIR__ ) . '/includes/mailer.php';

/**
 * Falla el test con un mensaje.
 *
 * @param string $message Mensaje.
 */
function cuchaforas_mailer_test_fail( $message ) {
	throw new RuntimeException( $message );
}

/**
 * PHPMailer mínimo para verificar la configuración.
 */
class Cuchaforas_Fake_Mailer {
	public $Host;
	public $Port;
	public $SMTPAuth;
	public $Username;
	public $Password;
	public $SMTPSecure;
	public $Timeout;
	public $Sender;
	public $smtp = false;

	public function isSMTP() {
		$this->smtp = true;
	}
}

$mailer = new Cuchaforas_Fake_Mailer();
cuchaforas_configure_smtp( $mailer );

if ( ! cuchaforas_smtp_is_configured() ) {
	cuchaforas_mailer_test_fail( 'Las constantes SMTP deberían considerarse configuradas.' );
}

if ( true !== $mailer->smtp ) {
	cuchaforas_mailer_test_fail( 'No se activó el transporte SMTP.' );
}

if ( 'smtp.hostinger.com' !== $mailer->Host ) {
	cuchaforas_mailer_test_fail( 'El host SMTP no coincide.' );
}

if ( 465 !== $mailer->Port ) {
	cuchaforas_mailer_test_fail( 'El puerto SMTP no coincide.' );
}

if ( true !== $mailer->SMTPAuth ) {
	cuchaforas_mailer_test_fail( 'La autenticación SMTP no está activa.' );
}

if ( 'no-reply@proyectocuchaforas.cl' !== $mailer->Username ) {
	cuchaforas_mailer_test_fail( 'El usuario SMTP no coincide.' );
}

if ( 'secreto-de-prueba' !== $mailer->Password ) {
	cuchaforas_mailer_test_fail( 'La contraseña SMTP no se aplicó.' );
}

if ( 'ssl' !== $mailer->SMTPSecure ) {
	cuchaforas_mailer_test_fail( 'El cifrado SMTP no coincide.' );
}

if ( 15 !== $mailer->Timeout ) {
	cuchaforas_mailer_test_fail( 'El timeout SMTP no se configuró.' );
}

if ( 'no-reply@proyectocuchaforas.cl' !== $mailer->Sender ) {
	cuchaforas_mailer_test_fail( 'El envelope sender no se configuró.' );
}

if ( 'no-reply@proyectocuchaforas.cl' !== cuchaforas_mail_from( 'default@example.com' ) ) {
	cuchaforas_mailer_test_fail( 'wp_mail_from no devolvió el remitente configurado.' );
}

if ( 'Cucháforas' !== cuchaforas_mail_from_name( 'WordPress' ) ) {
	cuchaforas_mailer_test_fail( 'wp_mail_from_name no devolvió el nombre esperado.' );
}

echo "Mailer SMTP: OK\n";
