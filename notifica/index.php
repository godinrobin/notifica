<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Flow Tech - App</title>
    <meta name="description" content="Aplicativo para gerenciar notificações push">
    <link rel="manifest" href="manifest.json">
    <meta name="theme-color" content="#212529">
    <link rel="apple-touch-icon" href="/flow/web-app-manifest-192x192.png">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.0/font/bootstrap-icons.css">
    <link rel="stylesheet" href="css/style.css">
    <!-- OneSignal SDK -->
    <script src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js" defer></script>
    <script>
        window.OneSignalDeferred = window.OneSignalDeferred || [];
        OneSignalDeferred.push(async function(OneSignal) {
            await OneSignal.init({
                appId: "366d70dd-a822-4b3e-9e00-688ed2c90c40",
            });
        });
    </script>
</head>
<body class="bg-dark text-light">
    <div class="container py-4">
        <!-- Cabeçalho com Logo -->
        <header class="text-center mb-4">
            <div class="logo-container mb-3">
                <img src="/flow/web-app-manifest-192x192.png" alt="Logo" class="img-fluid logo" id="logo">
            </div>
            <h1 class="mb-3">Flow Tech - App</h1>
            <div class="notification-icon">
                <i class="bi bi-bell-fill fs-1 text-warning pulse" id="bellIcon"></i>
            </div>
        </header>

        <!-- Mensagem de Status -->
        <div class="alert alert-info d-none" id="statusMessage" role="alert"></div>

        <!-- Card Principal -->
        <div class="card bg-dark text-light border-secondary rounded-4 shadow mb-4" id="notificationCard">
            <div class="card-body p-4">
                <h2 class="card-title mb-3">Ative as Notificações</h2>
                <p class="card-text">
                    Receba atualizações importantes diretamente no seu dispositivo. 
                    Clique no botão abaixo para permitir as notificações.
                </p>
                
                <button id="notificationBtn" class="btn btn-primary btn-lg w-100 mb-3">
                    <i class="bi bi-bell me-2"></i> Permitir Notificações
                </button>
                
                <div class="notification-status mt-3 text-center">
                    <span class="badge bg-secondary" id="notificationStatus">Notificações: Aguardando</span>
                </div>
            </div>
        </div>

        <!-- Card de Token do Dispositivo -->
        <div class="card bg-dark text-light border-secondary rounded-4 shadow mb-4" id="tokenCard">
            <div class="card-body p-4">
                <h3 class="card-title mb-3">Token do Dispositivo</h3>
                <div class="input-group mb-3">
                    <input type="text" class="form-control bg-dark text-light border-secondary" 
                           id="deviceToken" readonly placeholder="Token ainda não disponível">
                    <button class="btn btn-outline-light" type="button" id="copyTokenBtn">
                        <i class="bi bi-clipboard"></i>
                    </button>
                </div>
                <small class="text-muted">Este token identifica seu dispositivo no sistema de notificações.</small>
            </div>
        </div>

        <!-- Card de Tutoriais -->
        <div class="card bg-dark text-light border-secondary rounded-4 shadow mb-4">
            <div class="card-body p-4">
                <h3 class="card-title mb-3">Guia de Uso</h3>
                <div class="accordion" id="tutorialAccordion">
                    <div class="accordion-item bg-dark text-light border-secondary">
                        <h2 class="accordion-header">
                            <button class="accordion-button bg-dark text-light collapsed" type="button" 
                                    data-bs-toggle="collapse" data-bs-target="#androidGuide">
                                Guia para Android
                            </button>
                        </h2>
                        <div id="androidGuide" class="accordion-collapse collapse" data-bs-parent="#tutorialAccordion">
                            <div class="accordion-body">
                                <ol>
                                    <li>Clique em "Permitir Notificações"</li>
                                    <li>Confirme a permissão quando solicitado</li>
                                    <li>Adicione à tela inicial para instalação completa</li>
                                </ol>
                            </div>
                        </div>
                    </div>
                    <div class="accordion-item bg-dark text-light border-secondary">
                        <h2 class="accordion-header">
                            <button class="accordion-button bg-dark text-light collapsed" type="button" 
                                    data-bs-toggle="collapse" data-bs-target="#iosGuide">
                                Guia para iOS (Safari)
                            </button>
                        </h2>
                        <div id="iosGuide" class="accordion-collapse collapse" data-bs-parent="#tutorialAccordion">
                            <div class="accordion-body">
                                <ol>
                                    <li>Toque no ícone de compartilhamento <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Ei-share-apple.svg/512px-Ei-share-apple.svg.png" alt="Ícone de compartilhamento iOS" style="width: 24px; height: 24px; vertical-align: middle; margin-left: 5px; filter: brightness(0) invert(1);"></li>
                                    <li>Selecione "Adicionar à Tela de Início"</li>
                                    <li>Abra o aplicativo a partir da tela inicial</li>
                                    <li>Autorize as notificações quando solicitado</li>
                                </ol>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Área de Instalação PWA -->
        <div class="card bg-dark text-light border-secondary rounded-4 shadow mb-4">
            <div class="card-body p-4 text-center">
                <h3 class="card-title mb-3">Instalar Aplicativo</h3>
                <p>Adicione este aplicativo à sua tela inicial para acesso rápido.</p>
                <button id="installBtn" class="btn btn-success d-none">
                    <i class="bi bi-download me-2"></i> Instalar Aplicativo
                </button>
                <div id="installMessage" class="mt-2"></div>
            </div>
        </div>

        <!-- Redes Sociais -->
        <div class="social-links text-center mt-4 mb-3">
            <a href="https://instagram.com/flowtech.cloud" class="btn btn-outline-light mx-2" target="_blank">
                <i class="bi bi-instagram me-2"></i> Instagram
            </a>
            <a href="https://wa.me/553172385290?text=Opa,%20tenho%20interesse!" class="btn btn-outline-light mx-2" target="_blank">
                <i class="bi bi-whatsapp me-2"></i> WhatsApp
            </a>
        </div>

        <!-- Rodapé -->
        <footer class="text-center mt-4 text-muted">
            <p>&copy; <?php echo date('Y'); ?> - Gerenciador de Notificações</p>
            <p class="small">Versão 1.0.0</p>
        </footer>
    </div>

    <!-- Scripts -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script src="js/app.js"></script>
</body>
</html>