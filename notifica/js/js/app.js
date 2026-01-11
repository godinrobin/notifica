// Variáveis globais
let deferredPrompt;
let oneSignalInitialized = false;
let deviceToken = '';
let isCheckingPermission = false;
let checkAttemptsRemaining = 10; // Controle de tentativas de recuperação do token
let oneSignalReady = false; // Variável para rastrear quando o OneSignal está realmente pronto

// Elementos DOM
const notificationBtn = document.getElementById('notificationBtn');
const notificationStatus = document.getElementById('notificationStatus');
const deviceTokenInput = document.getElementById('deviceToken');
const copyTokenBtn = document.getElementById('copyTokenBtn');
const installBtn = document.getElementById('installBtn');
const installMessage = document.getElementById('installMessage');
const statusMessage = document.getElementById('statusMessage');
const bellIcon = document.getElementById('bellIcon');
const logo = document.getElementById('logo');
const tokenContainer = document.getElementById('tokenCard'); // Referência específica ao card do token
const notificationContainer = document.getElementById('notificationCard'); // Referência específica ao card de notificação

// Inicialização quando o DOM estiver completamente carregado
document.addEventListener('DOMContentLoaded', function() {
    console.log('Aplicativo de Notificações Push iniciado');
    
    // Garantir que o container de notificação esteja visível
    if (notificationContainer) {
        notificationContainer.style.display = 'block';
    }
    
    // Ocultar apenas o container de token inicialmente
    hideTokenContainer();
    
    // Verificar se existe um token armazenado
    const savedToken = localStorage.getItem('oneSignalToken');
    if (savedToken) {
        deviceToken = savedToken;
        // Preencher o campo de token
        if (deviceTokenInput) {
            deviceTokenInput.value = savedToken;
        }
        // Mostrar o container do token se temos um token salvo
        showTokenContainer();
        console.log('Token recuperado do armazenamento local:', deviceToken);
        
        // Se temos um token salvo, atualizar a interface para notificações permitidas
        updateNotificationUI('granted');
    }
    
    initializeApp();
    setupEventListeners();
    
    // Verificar status atual das notificações após breve delay para garantir inicialização completa
    setTimeout(() => {
        checkNotificationStatus();
        
        // Verificar novamente após um tempo maior para garantir que o OneSignal teve tempo de inicializar completamente
        setTimeout(() => {
            if (Notification.permission === 'granted' && !deviceToken) {
                console.log('Segunda tentativa de verificação após inicialização completa');
                getAndDisplayToken();
            }
        }, 3000);
    }, 1000);
});

// Função para mostrar o container do token
function showTokenContainer() {
    console.log("Mostrando container do token");
    if (tokenContainer) {
        tokenContainer.style.display = 'block';
    }
    // Também habilitar o botão de cópia
    if (copyTokenBtn) {
        copyTokenBtn.disabled = false;
    }
}

// Função para ocultar o container do token
function hideTokenContainer() {
    console.log("Ocultando container do token");
    if (tokenContainer) {
        tokenContainer.style.display = 'none';
    }
    // Também desabilitar o botão de cópia
    if (copyTokenBtn) {
        copyTokenBtn.disabled = true;
    }
}

// Função para obter e exibir o token usando a API correta do OneSignal v16
async function getAndDisplayToken() {
    console.log("Verificando token...");
    
    // Ocultar apenas o container de token até que tenhamos certeza que existe um token
    hideTokenContainer();
    
    // Garantir que o container de notificação permaneça visível
    if (notificationContainer) {
        notificationContainer.style.display = 'block';
    }
    
    if (!window.OneSignal) {
        console.error("OneSignal não está disponível");
        showStatus("OneSignal não está disponível", "danger");
        return;
    }

    try {
        // Usar a nova API do OneSignal v16 - obtendo token diretamente do PushSubscription
        const token = OneSignal.User.PushSubscription.id;
        
        if (token) {
            console.log("Token obtido com sucesso:", token);
            
            // Atualizar o valor do token no input
            if (deviceTokenInput) {
                deviceTokenInput.value = token;
                deviceToken = token; // Atualizar variável global
                
                // Salvar no localStorage
                localStorage.setItem('oneSignalToken', token);
            }
            
            // Mostrar o container do token
            showTokenContainer();
            
            // Atualizar o botão para indicar que as notificações estão permitidas
            if (notificationBtn) {
                notificationBtn.innerHTML = '<i class="bi bi-check-circle me-2"></i>Notificações Permitidas';
                notificationBtn.classList.replace('btn-primary', 'btn-success');
                notificationBtn.disabled = true;
            }
        } else {
            console.log("Token ainda não disponível");
            hideTokenContainer();
            
            // Se estiver em PWA iOS, tentar novamente após alguns segundos
            if (window.navigator.standalone === true) {
                setTimeout(getAndDisplayToken, 3000);
            }
        }
    } catch (error) {
        console.error("Erro ao obter token:", error);
        hideTokenContainer();
        
        // Se o erro indicar que o OneSignal não está pronto, tentar novamente
        if (error.message.includes('not initialized') || error.message.includes('not ready')) {
            setTimeout(getAndDisplayToken, 2000);
        }
    }
}

// Função de inicialização
function initializeApp() {
    // Verificar e configurar OneSignal
    if (window.OneSignal) {
        try {
            console.log('Configurando OneSignal...');
            
            // Adicionar listener para permissão de notificação
            OneSignal.Notifications.addEventListener('permissionChange', onPermissionChange);
            
            // Listener para obter subscription ID
            OneSignal.User.addEventListener('change', onUserChange);
            
            // Verificar se há uma assinatura existente
            OneSignal.User.PushSubscription.addEventListener('change', onPushSubscriptionChange);
            
            // Verificar se já tem permissão e se inscrever de imediato
            OneSignal.Notifications.addEventListener('permissionPromptDisplay', () => {
                console.log('Prompt de permissão exibido');
            });
            
            // Após autorização
            OneSignal.Notifications.addEventListener('click', () => {
                console.log('Notificação clicada');
            });
            
            // Marcar o OneSignal como configurado
            oneSignalInitialized = true;
            
            
            // Forçar verificação inicial após breve delay
            setTimeout(() => {
                console.log('Verificando token após inicialização...');
                getAndDisplayToken();
                
                // Se o navegador já tem permissão, forçar a inscrição
                if (Notification.permission === 'granted') {
                    console.log('Permissão já concedida, forçando inscrição...');
                    
                    // Inscrever usando a API push
                    OneSignal.User.PushSubscription.optIn().then(() => {
                        console.log('Inscrição forçada concluída');
                        
                        // Verificar novamente após a inscrição forçada
                        setTimeout(() => {
                            getAndDisplayToken();
                        }, 1000);
                    }).catch(error => {
                        console.error('Erro ao forçar inscrição:', error);
                    });
                }
            }, 1500);
        } catch (error) {
            console.error('Erro ao configurar OneSignal:', error);
            showStatus('Erro ao configurar notificações', 'danger');
        }
    } else {
        console.warn('OneSignal não está disponível');
        
        
        // Verificar periodicamente se o OneSignal foi carregado
        const checkForOneSignal = setInterval(() => {
            if (window.OneSignal) {
                console.log("OneSignal carregado tardiamente, inicializando...");
                clearInterval(checkForOneSignal);
                initializeApp();
            }
        }, 1000);
    }
    
    // Verificar compatibilidade PWA
    checkPWACompatibility();
}

// Configurar event listeners
function setupEventListeners() {
    // Botão de permissão de notificação
    if (notificationBtn) {
        notificationBtn.addEventListener('click', requestNotificationPermission);
    }
    
    // Botão de cópia de token
    if (copyTokenBtn) {
        copyTokenBtn.addEventListener('click', copyTokenToClipboard);
    }
    
    // Botão de instalação PWA
    if (installBtn) {
        installBtn.addEventListener('click', installPWA);
    }
    
    // Animação ao passar o mouse no logo
    if (logo) {
        logo.addEventListener('mouseover', function() {
            bellIcon.classList.add('pulse');
        });
        
        logo.addEventListener('mouseout', function() {
            if (Notification.permission !== 'granted') {
                bellIcon.classList.add('pulse');
            }
        });
    }
    
    // Verificar atualizações de status periodicamente (a cada 3 segundos)
    let checkInterval = setInterval(() => {
        if (Notification.permission === 'granted' && !deviceToken && checkAttemptsRemaining > 0) {
            console.log('Verificação periódica do token...');
            getAndDisplayToken();
        } else if (deviceToken || checkAttemptsRemaining <= 0) {
            // Parar de verificar se já temos o token ou esgotamos as tentativas
            clearInterval(checkInterval);
            console.log('Verificações periódicas concluídas.');
            
            // Se esgotamos as tentativas sem sucesso
            if (!deviceToken && checkAttemptsRemaining <= 0) {
                console.error('Não foi possível recuperar o token após múltiplas tentativas');
                showStatus('Não foi possível recuperar seu token de dispositivo. Tente reiniciar o aplicativo.', 'warning');
            }
        }
    }, 3000);
    
    // Manipulador para eventos de foco da janela
    window.addEventListener('focus', () => {
        console.log('Janela recebeu foco, verificando status...');
        
        // Se temos permissão mas não token, tentar novamente quando o usuário voltar para a aplicação
        if (Notification.permission === 'granted' && !deviceToken && checkAttemptsRemaining > 0) {
            getAndDisplayToken();
        }
    });
}

// Solicitar permissão para notificações
async function requestNotificationPermission() {
    if (!('Notification' in window)) {
        showStatus('Notificações não são suportadas neste navegador', 'danger');
        return;
    }
    
    if (isCheckingPermission) return;
    isCheckingPermission = true;
    
    try {
        // Resetar contagem de tentativas
        checkAttemptsRemaining = 10;
        
        // Animação do botão
        notificationBtn.classList.add('btn-pulse');
        setTimeout(() => notificationBtn.classList.remove('btn-pulse'), 500);
        
        // Atualizar UI imediatamente para feedback visual
        notificationStatus.textContent = 'Notificações: Solicitando...';
        notificationStatus.className = 'badge bg-info';
        
        if (window.OneSignal) {
            // Usando OneSignal para solicitar permissão
            console.log('Solicitando permissão via OneSignal...');
            
            try {
                await OneSignal.Notifications.requestPermission();
                console.log('Permissão de notificação solicitada via OneSignal');
                
                // Verificar resultado após breve delay
                setTimeout(() => {
                    if (Notification.permission === 'granted') {
                        // Se permitido, tentar obter o token
                        getAndDisplayToken();
                    } else {
                        isCheckingPermission = false;
                    }
                }, 1000);
                
                // Fazer mais uma verificação após um tempo maior
                setTimeout(() => {
                    getAndDisplayToken();
                    isCheckingPermission = false;
                }, 3000);
            } catch (error) {
                console.error('Erro ao solicitar permissão via OneSignal:', error);
                isCheckingPermission = false;
                showStatus('Erro ao solicitar permissão', 'danger');
            }
        } else {
            // Fallback para a API nativa se OneSignal não estiver disponível
            const permission = await Notification.requestPermission();
            console.log('Permissão de notificação: ', permission);
            
            if (permission === 'granted') {
                updateNotificationUI('granted');
            } else if (permission === 'denied') {
                updateNotificationUI('denied');
                showStatus('Permissão para notificações negada', 'warning');
            } else {
                updateNotificationUI('default');
                showStatus('Permissão para notificações pendente', 'info');
            }
            
            isCheckingPermission = false;
        }
    } catch (error) {
        console.error('Erro ao solicitar permissão:', error);
        showStatus('Erro ao solicitar permissão de notificação', 'danger');
        isCheckingPermission = false;
    }
}

// Callback de mudança de permissão
function onPermissionChange(permission) {
    console.log('Permissão mudou para:', permission);
    isCheckingPermission = false;
    
    // Garantir que o container de notificação esteja visível
    if (notificationContainer) {
        notificationContainer.style.display = 'block';
    }
    
    // Atualizar a interface
    updateNotificationUI(permission === 'granted' ? 'granted' : 
                        permission === 'denied' ? 'denied' : 'default');
    
    // Se a permissão foi concedida, verificar o token
    if (permission === 'granted' && !deviceToken) {
        checkAttemptsRemaining = 10; // Resetar contagem de tentativas
        getAndDisplayToken();
    }
}

// Callback de mudança de inscrição push
function onPushSubscriptionChange(subscription) {
    console.log('Status da inscrição push mudou:', subscription);
    
    // Garantir que o container de notificação esteja visível
    if (notificationContainer) {
        notificationContainer.style.display = 'block';
    }
    
    if (subscription && subscription.token) {
        deviceToken = subscription.token;
        deviceTokenInput.value = subscription.token;
        showTokenContainer();
        localStorage.setItem('oneSignalToken', subscription.token);
    } else if (Notification.permission === 'granted') {
        // Se tinha permissão mas não tem token, verificar novamente
        getAndDisplayToken();
    } else {
        hideTokenContainer();
    }
}

// Callback de mudança de usuário
function onUserChange(user) {
    console.log('Mudança de usuário detectada', user);
    
    // Garantir que o container de notificação esteja visível
    if (notificationContainer) {
        notificationContainer.style.display = 'block';
    }
    
    // Verificar se precisamos atualizar o token
    if (Notification.permission === 'granted') {
        getAndDisplayToken();
    }
}

// Atualizar a interface com base no status da permissão
function updateNotificationUI(permission) {
    if (!notificationStatus || !notificationBtn) return;
    
    // Detectar iOS/Safari
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    
    switch (permission) {
        case 'granted':
            notificationStatus.textContent = 'Notificações: Ativadas';
            notificationStatus.className = 'badge bg-success';
            notificationBtn.innerHTML = '<i class="bi bi-check-circle me-2"></i>Notificações Permitidas';
            notificationBtn.classList.remove('btn-primary');
            notificationBtn.classList.add('btn-success');
            notificationBtn.disabled = true;
            
            if (bellIcon) bellIcon.classList.remove('pulse');  // Para a animação
            
            // Verificar se precisamos obter o token
            if (!deviceToken && window.OneSignal) {
                getAndDisplayToken();
            }
            break;
            
        case 'denied':
            notificationStatus.textContent = 'Notificações: Bloqueadas';
            notificationStatus.className = 'badge bg-danger';
            notificationBtn.textContent = 'Notificações Bloqueadas';
            notificationBtn.classList.remove('btn-primary');
            notificationBtn.classList.add('btn-danger');
            notificationBtn.innerHTML = '<i class="bi bi-bell-slash-fill me-2"></i> Notificações Bloqueadas';
            notificationBtn.disabled = true;
            
            if (bellIcon) bellIcon.classList.remove('pulse');  // Para a animação
            hideTokenContainer(); // Esconder apenas o container do token
            break;
            
        case 'não-suportado':
            if (isIOS) {
                // Mostrar instruções específicas para iOS/Safari
                notificationStatus.textContent = 'Notificações: Configurar Safari';
                notificationStatus.className = 'badge bg-info';
                notificationBtn.innerHTML = '<i class="bi bi-info-circle me-2"></i>Instruções para Safari';
                notificationBtn.classList.remove('btn-primary', 'btn-secondary');
                notificationBtn.classList.add('btn-info');
                notificationBtn.disabled = false;
                
                // Abrir automaticamente o guia do iOS no accordion
                const iosGuide = document.getElementById('iosGuide');
                if (iosGuide) {
                    iosGuide.classList.add('show');
                }
                
                if (bellIcon) bellIcon.classList.add('pulse');
            } else {
                notificationStatus.textContent = 'Notificações: Não Suportadas';
                notificationStatus.className = 'badge bg-secondary';
                notificationBtn.innerHTML = '<i class="bi bi-x-circle me-2"></i>Não Suportado';
                notificationBtn.classList.remove('btn-primary');
                notificationBtn.classList.add('btn-secondary');
                notificationBtn.disabled = true;
                
                if (bellIcon) bellIcon.classList.remove('pulse');
            }
            hideTokenContainer(); // Esconder apenas o container do token
            break;
            
        default:  // 'default' ou outros estados
            notificationStatus.textContent = 'Notificações: Aguardando';
            notificationStatus.className = 'badge bg-warning text-dark';
            notificationBtn.textContent = 'Permitir Notificações';
            notificationBtn.classList.remove('btn-success', 'btn-danger', 'btn-secondary');
            notificationBtn.classList.add('btn-primary');
            notificationBtn.innerHTML = '<i class="bi bi-bell me-2"></i> Permitir Notificações';
            notificationBtn.disabled = false;
            
            if (bellIcon) bellIcon.classList.add('pulse');  // Ativa a animação
            hideTokenContainer(); // Esconder apenas o container do token
    }
}

// Copiar token para a área de transferência
async function copyTokenToClipboard() {
    if (!deviceToken) {
        showStatus('Nenhum token disponível para copiar', 'warning');
        return;
    }
    
    try {
        await navigator.clipboard.writeText(deviceToken);
        
        // Animação de cópia
        copyTokenBtn.classList.add('copied-animation');
        setTimeout(() => copyTokenBtn.classList.remove('copied-animation'), 300);
        
        showStatus('Token copiado para a área de transferência', 'success');
    } catch (error) {
        console.error('Erro ao copiar para a área de transferência:', error);
        showStatus('Erro ao copiar token', 'danger');
        
        // Fallback para método mais compatível
        try {
            const textarea = document.createElement('textarea');
            textarea.value = deviceToken;
            textarea.style.position = 'fixed';
            document.body.appendChild(textarea);
            textarea.focus();
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            showStatus('Token copiado para a área de transferência (método alternativo)', 'success');
        } catch (e) {
            console.error('Erro no método alternativo de cópia:', e);
            showStatus('Não foi possível copiar o token. Por favor, selecione e copie manualmente.', 'warning');
        }
    }
}

// Verificar compatibilidade com PWA
function checkPWACompatibility() {
    // Verificar se o navegador suporta requisitos PWA
    const isPWACompatible = 'serviceWorker' in navigator && 
                           'PushManager' in window &&
                           'Notification' in window;
    
    if (!isPWACompatible) {
        showStatus('Seu navegador não suporta todos os recursos necessários para PWA', 'warning');
        
        if (installMessage) {
            installMessage.innerHTML = '<div class="text-warning">Seu navegador não suporta todos os recursos de PWA</div>';
        }
    }
    
    // Detectar iOS
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    if (isIOS) {
        // Mostrar instruções específicas para iOS
        if (installMessage) {
            installMessage.innerHTML = '<div class="mt-2 text-info">Para instalar no iOS, toque em <i class="bi bi-share"></i> e depois em "Adicionar à Tela de Início"</div>';
        }
    }
    
    // Evento de instalação PWA
    window.addEventListener('beforeinstallprompt', (e) => {
        // Prevenir o prompt automático
        e.preventDefault();
        // Armazenar o evento para uso posterior
        deferredPrompt = e;
        // Mostrar o botão de instalação
        if (installBtn) {
            installBtn.classList.remove('d-none');
        }
    });
    
    // Verificar se já está instalado
    window.addEventListener('appinstalled', () => {
        if (installBtn) installBtn.classList.add('d-none');
        if (installMessage) {
            installMessage.innerHTML = '<div class="text-success">Aplicativo instalado com sucesso!</div>';
        }
        showStatus('Aplicativo instalado com sucesso!', 'success');
        console.log('PWA instalado com sucesso');
    });
    
    // Detectar se já está sendo executado como PWA
    if (window.matchMedia('(display-mode: standalone)').matches || 
        window.navigator.standalone === true) {
        if (installBtn) installBtn.classList.add('d-none');
        if (installMessage) {
            installMessage.innerHTML = '<div class="text-success">Aplicativo já está instalado</div>';
        }
        console.log('Aplicativo já está em modo standalone/instalado');
    }
}

// Instalar PWA
async function installPWA() {
    if (!deferredPrompt) {
        showStatus('Não é possível instalar o aplicativo agora', 'warning');
        return;
    }
    
    try {
        // Mostrar o prompt de instalação
        deferredPrompt.prompt();
        // Aguardar a escolha do usuário
        const choiceResult = await deferredPrompt.userChoice;
        
        if (choiceResult.outcome === 'accepted') {
            console.log('Usuário aceitou a instalação do PWA');
            showStatus('Instalando aplicativo...', 'info');
        } else {
            console.log('Usuário recusou a instalação do PWA');
            showStatus('Instalação cancelada', 'warning');
        }
    } catch (error) {
        console.error('Erro ao instalar PWA:', error);
        showStatus('Erro ao instalar aplicativo', 'danger');
    } finally {
        // Limpar a referência prompt
        deferredPrompt = null;
        // Esconder o botão de instalação
        if (installBtn) installBtn.classList.add('d-none');
    }
}

// Mostrar mensagem de status para o usuário
function showStatus(message, type = 'info') {
    if (!statusMessage) return;
    
    // Remover classes anteriores
    statusMessage.className = 'alert fade-in';
    
    // Adicionar classe de acordo com o tipo
    switch (type) {
        case 'success':
            statusMessage.classList.add('alert-success');
            break;
        case 'warning':
            statusMessage.classList.add('alert-warning');
            break;
        case 'danger':
            statusMessage.classList.add('alert-danger');
            break;
        default:
            statusMessage.classList.add('alert-info');
    }
    
    // Definir a mensagem
    statusMessage.textContent = message;
    statusMessage.classList.remove('d-none');
    
    // Esconder após alguns segundos
    setTimeout(() => {
        statusMessage.classList.add('d-none');
    }, 5000);
}

// Verificar o status atual da permissão de notificação
function checkNotificationStatus() {
    console.log('Verificando status atual da permissão de notificação...');
    
    // Garantir que o container de notificação permaneça visível
    if (notificationContainer) {
        notificationContainer.style.display = 'block';
    }
    
    if (!('Notification' in window)) {
        updateNotificationUI('não-suportado');
        console.warn('Notificações não são suportadas neste navegador');
        return;
    }
    
    const permission = Notification.permission;
    console.log('Status atual da permissão de notificação:', permission);
    
    // Atualizar a interface com base no status atual
    updateNotificationUI(permission);
    
    // Se temos permissão concedida e OneSignal está disponível, verificar o token
    if (permission === 'granted' && window.OneSignal && !deviceToken) {
        console.log('Permissão já concedida, verificando token...');
        setTimeout(() => {
            getAndDisplayToken();
        }, 1000);
    }
}