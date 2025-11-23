<h1 class="nombre-pagina" >Olvide Password</h1>
<p class="descripcion-pagina" >Restablece tu password escribiendo tu email a continuacion</p>

<?php 
    include_once __DIR__ . '/../templates/alertas.php';
?>

<?php if (isset($error) && $error): ?>
    <div class="alerta error">Hubo un problema con el email ingresado.</div>
<?php endif; ?>

<form class="formulario" method="POST" action="/olvide">

    <div class="campo">
        <label for="email">Email</label>
        <input 
            type="email"
            id="email"
            name="email"
            placeholder="Tu Email"
        />

    </div>

    <input type="submit" class="boton" value="Enviar Instrucciones">
</form>

<div class="acciones">
    <a href="/">¿Ya tienes una cuenta? Iniciar Sesión</a>
    <a href="/crear-cuenta">¿Aun no tienes una cuenta? Crear una</a>    

</div>