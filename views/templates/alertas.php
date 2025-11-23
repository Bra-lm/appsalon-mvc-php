<?php
    foreach($alertas as $key => $mensajes):
        foreach($mensajes as $memsaje):
?>
    <div class="alerta <?php echo $key; ?>">
        <?php echo $memsaje; ?>
    </div>

<?php
        endforeach;
    endforeach;
?>
        
        