# Configuración local de las herramientas Windows del Tablón Familiar.
# 1) Copia este archivo a config.local.ps1 (queda fuera de git) y edita los valores.
# 2) Reserva la IP de la tablet en el router (DHCP estático) para que nunca cambie.

$TablonTabletIp = "192.168.1.50"                                    # IP de la tablet en tu red
$TablonPagesUrl = "https://alexrequeni4dev-droid.github.io/tablon-familiar/"   # URL de Pages (404 hasta desplegar con T1)
$TablonPuerto   = 2971                                              # Puerto REST de WallPanel (no cambiar)
