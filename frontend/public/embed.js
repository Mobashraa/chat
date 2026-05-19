(function() {
  const scriptTag = document.currentScript;
  const botId = scriptTag.getAttribute('data-bot-id') || 'default';
  
  // Create chat button
  const button = document.createElement('button');
  button.innerHTML = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
  `;
  button.style.position = 'fixed';
  button.style.bottom = '20px';
  button.style.right = '20px';
  button.style.width = '60px';
  button.style.height = '60px';
  button.style.borderRadius = '30px';
  button.style.backgroundColor = '#2563eb';
  button.style.color = 'white';
  button.style.border = 'none';
  button.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
  button.style.cursor = 'pointer';
  button.style.zIndex = '999999';
  button.style.display = 'flex';
  button.style.alignItems = 'center';
  button.style.justifyContent = 'center';
  button.style.transition = 'transform 0.2s';
  
  button.onmouseover = () => button.style.transform = 'scale(1.05)';
  button.onmouseout = () => button.style.transform = 'scale(1)';

  // Create iframe container
  const iframeContainer = document.createElement('div');
  iframeContainer.style.position = 'fixed';
  iframeContainer.style.bottom = '90px';
  iframeContainer.style.right = '20px';
  iframeContainer.style.width = '400px';
  iframeContainer.style.height = '600px';
  iframeContainer.style.maxWidth = 'calc(100vw - 40px)';
  iframeContainer.style.maxHeight = 'calc(100vh - 110px)';
  iframeContainer.style.borderRadius = '16px';
  iframeContainer.style.boxShadow = '0 8px 32px rgba(0,0,0,0.15)';
  iframeContainer.style.overflow = 'hidden';
  iframeContainer.style.zIndex = '999999';
  iframeContainer.style.display = 'none';
  iframeContainer.style.transition = 'opacity 0.3s ease';
  iframeContainer.style.opacity = '0';

  const iframe = document.createElement('iframe');
  iframe.src = `http://localhost:3000/chat/${botId}`;
  iframe.style.width = '100%';
  iframe.style.height = '100%';
  iframe.style.border = 'none';

  iframeContainer.appendChild(iframe);
  document.body.appendChild(button);
  document.body.appendChild(iframeContainer);

  let isOpen = false;
  button.onclick = () => {
    isOpen = !isOpen;
    if (isOpen) {
      iframeContainer.style.display = 'block';
      setTimeout(() => iframeContainer.style.opacity = '1', 10);
      button.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      `;
    } else {
      iframeContainer.style.opacity = '0';
      setTimeout(() => iframeContainer.style.display = 'none', 300);
      button.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      `;
    }
  };
})();
