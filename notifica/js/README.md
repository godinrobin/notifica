# Gerenciador de Notificações Push

Um aplicativo web progressivo (PWA) para gerenciar notificações push usando OneSignal.

## Características

- Interface com tema escuro
- Suporte completo a PWA (instalável em dispositivos)
- Integração com OneSignal para notificações push
- Design responsivo para todos os dispositivos
- Suporte a iOS e Android
- Animações e efeitos visuais
- Gerenciamento de tokens de dispositivo

## Tecnologias Utilizadas

- PHP para backend
- HTML5/CSS3 para frontend
- JavaScript para interatividade
- OneSignal para notificações push
- Bootstrap 5 para estilização
- OneSignalSDKWorker.js para funcionalidades PWA

## Requisitos

- Servidor web com PHP
- Certificado SSL (necessário para notificações push)
- Conta no OneSignal
- Navegador moderno com suporte a PWA

## Instalação

1. Clone este repositório para seu servidor web:
   ```
   git clone https://github.com/seu-usuario/push-notification-app.git
   ```

2. Configure seu ID do OneSignal no arquivo `index.php`:
   ```javascript
   appId: "seu-app-id-do-onesignal"
   ```

3. Substitua os ícones na pasta `flow/` pelos ícones da sua marca, mantendo os nomes:
   - web-app-manifest-192x192.png
   - web-app-manifest-512x512.png

4. Atualize as URLs das redes sociais no arquivo `index.php`

5. Acesse o aplicativo através do seu navegador

## Estrutura do Projeto

```
/
├── index.php              # Página principal
├── css/
│   └── style.css          # Estilos CSS
├── js/
│   └── app.js             # JavaScript principal
├── flow/                  # Diretório de ícones
│   ├── web-app-manifest-192x192.png
│   └── web-app-manifest-512x512.png
├── manifest.json          # Manifesto para PWA
└── README.md              # Documentação
```

## Uso

1. Acesse o aplicativo através de um navegador moderno
2. Clique em "Permitir Notificações" para ativar as notificações push
3. O token do dispositivo será exibido e pode ser copiado
4. Para instalar como aplicativo, use o botão "Instalar Aplicativo" ou o menu do navegador

## Guia para iOS (Safari)

1. Acesse o aplicativo no Safari
2. Toque no ícone de compartilhamento
3. Selecione "Adicionar à Tela de Início"
4. Abra o aplicativo a partir da tela inicial
5. Autorize as notificações quando solicitado

## Solução de Problemas

- **Notificações não funcionam**: Verifique se o navegador tem permissões de notificação ativadas
- **Não é possível instalar**: Certifique-se de que está usando HTTPS e um navegador compatível com PWA
- **Token não aparece**: Verifique a conexão com o OneSignal no console do navegador

## Licença

Este projeto está licenciado sob a licença MIT - veja o arquivo LICENSE para detalhes.

## Contato

Para suporte ou dúvidas, entre em contato através das redes sociais listadas no aplicativo. 