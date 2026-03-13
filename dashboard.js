document.addEventListener('DOMContentLoaded', () => {
    // Standardize all element selectors
    const sidebar = document.getElementById('sidebar');
    const sidebarDesktopToggle = document.getElementById('sidebarDesktopToggle');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const newChatBtn = document.getElementById('newChatBtn');
    const chatArea = document.getElementById('chatArea');
    const messagesContainer = document.getElementById('messagesContainer');
    const chatInput = document.getElementById('userInput'); // Maps to HTML ID
    const sendBtn = document.getElementById('sendBtn');
    
    let isPendingChat = messagesContainer?.children.length === 0; 

    // Desktop Sidebar Toggle
    if (sidebarDesktopToggle && sidebar) {
        sidebarDesktopToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            localStorage.setItem('sidebarCollapsed', sidebar.classList.contains('collapsed'));
        });

        const isCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
        if (isCollapsed) sidebar.classList.add('collapsed');
    }

    // Mobile Sidebar Toggle
    if (mobileMenuToggle && sidebar && sidebarOverlay) {
        mobileMenuToggle.addEventListener('click', () => {
            sidebar.classList.add('active');
            sidebarOverlay.classList.add('active');
        });
    }

    // Close buttons & triggers
    [sidebarToggle, sidebarOverlay].forEach(trigger => {
        if (trigger) {
            trigger.addEventListener('click', () => {
                sidebar.classList.remove('active');
                sidebarOverlay.classList.remove('active');
            });
        }
    });

    // New Chat Button logic
    if (newChatBtn) {
        newChatBtn.addEventListener('click', () => {
            if (messagesContainer) messagesContainer.innerHTML = '';
            const welcome = document.querySelector('.welcome-container');
            if (welcome) welcome.style.display = 'block';
            if (chatInput) {
                chatInput.value = '';
                chatInput.style.height = 'auto';
            }
            isPendingChat = true;
            document.querySelectorAll('.chat-item').forEach(item => item.classList.remove('active'));
        });
    }

    // Auto-resize textarea
    if (chatInput) {
        chatInput.addEventListener('input', () => {
            chatInput.style.height = 'auto';
            chatInput.style.height = chatInput.scrollHeight + 'px';
        });
    }

    // Send message logic
    function sendMessage() {
        if (!chatInput) return;
        const text = chatInput.value.trim();
        if (text) {
            // Check if this is the first USER message in this container
            const userMessages = messagesContainer ? messagesContainer.querySelectorAll('.message.user').length : 0;
            const isFirstUserMessage = userMessages === 0 || isPendingChat;

            addMessage(text, 'user');
            chatInput.value = '';
            chatInput.style.height = 'auto';
            
            if (isPendingChat) isPendingChat = false;

            setTimeout(() => {
                simulateAIResponse(text, isFirstUserMessage);
            }, 1000);
        }
    }

    function addMessage(text, type) {
        if (!messagesContainer) return;
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', type);
        
        const index = messagesContainer.children.length;
        messageDiv.style.animationDelay = `${index * 0.1}s`;

        messageDiv.innerHTML = `
            <div class="message-content">
                ${text}
            </div>
        `;
        messagesContainer.appendChild(messageDiv);
        
        if (chatArea) {
            chatArea.scrollTo({
                top: chatArea.scrollHeight,
                behavior: 'smooth'
            });
        }

        // Hide welcome card if there are messages
        const welcome = document.querySelector('.welcome-container');
        if (welcome && messagesContainer.children.length > 0) {
            welcome.style.opacity = '0';
            setTimeout(() => {
                welcome.style.display = 'none';
            }, 600);
        }
    }

    function createSidebarItem(title) {
        const activeChatList = document.getElementById('activeChatList');
        if (!activeChatList) return;

        // Remove active from any current item
        document.querySelectorAll('.chat-item').forEach(item => item.classList.remove('active'));

        const newItem = document.createElement('li');
        newItem.className = 'chat-item active';
        newItem.innerHTML = `
            <svg class="chat-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            <span class="chat-text">${title}</span>
            <div class="chat-item-actions">
                <button class="action-btn edit" title="Edit">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                </button>
                <button class="action-btn delete" title="Hapus">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
        `;
        
        // Prepend to list
        activeChatList.insertBefore(newItem, activeChatList.firstChild);

        // Add interactive behavior to the new item
        newItem.addEventListener('click', (e) => {
            if (e.target.closest('.action-btn')) return;
            document.querySelectorAll('.chat-item').forEach(i => i.classList.remove('active'));
            newItem.classList.add('active');
        });

        // Delete behavior
        newItem.querySelector('.delete').addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm('Hapus percakapan ini?')) {
                newItem.remove();
            }
        });

        // Edit behavior
        newItem.querySelector('.edit').addEventListener('click', (e) => {
            e.stopPropagation();
            const textSpan = newItem.querySelector('.chat-text');
            const currentTitle = textSpan.innerText;
            const newTitle = prompt('Masukkan nama baru untuk percakapan:', currentTitle);
            if (newTitle && newTitle.trim() !== "") {
                textSpan.innerText = newTitle.trim();
            }
        });
    }

    // Add interactivity to initial sidebar items
    document.querySelectorAll('.chat-item').forEach(item => {
        // Add action buttons to existing items
        const textSpan = item.querySelector('.chat-text');
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'chat-item-actions';
        actionsDiv.innerHTML = `
            <button class="action-btn edit" title="Edit">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
            </button>
            <button class="action-btn delete" title="Hapus">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
            </button>
        `;
        item.appendChild(actionsDiv);

        item.addEventListener('click', (e) => {
            if (e.target.closest('.action-btn')) return;
            document.querySelectorAll('.chat-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
        });

        // Delete behavior for existing items
        item.querySelector('.delete').addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm('Hapus percakapan ini?')) {
                item.remove();
            }
        });

        // Edit behavior for existing items
        item.querySelector('.edit').addEventListener('click', (e) => {
            e.stopPropagation();
            const textSpan = item.querySelector('.chat-text');
            const currentTitle = textSpan.innerText;
            const newTitle = prompt('Masukkan nama baru untuk percakapan:', currentTitle);
            if (newTitle && newTitle.trim() !== "") {
                textSpan.innerText = newTitle.trim();
            }
        });
    });

    function simulateAIResponse(userText, shouldAddToSidebar = false) {
        let response = "Saya mengerti. Sebagai asisten bisnis Zon AI, saya akan menganalisis data Anda untuk memberikan saran terbaik.";
        
        const lowerText = userText.toLowerCase();
        if (lowerText.includes('halo') || lowerText.includes('hi')) {
            response = "Halo! Senang bertemu Anda lagi. Ada yang bisa saya bantu dengan operasional UMKM Anda hari ini?";
        } else if (lowerText.includes('onmenu')) {
            response = "Data transaksi dari OnMenu menunjukkan kenaikan pesanan di sore hari. Apakah Anda ingin saya membantu mengoptimalkan stok bahan baku untuk jam tersebut?";
        } else if (lowerText.includes('strategi') || lowerText.includes('bisnis')) {
            response = "Berdasarkan tren pasar saat ini, saya menyarankan untuk fokus pada loyalitas pelanggan melalui program reward digital. Apakah Anda ingin melihat draf programnya?";
        }

        addMessage(response, 'ai');

        if (shouldAddToSidebar) {
            // Smart title generation: Use first 25 chars but don't cut words
            let title = userText.trim();
            if (title.length > 25) {
                title = title.substring(0, 25);
                const lastSpace = title.lastIndexOf(' ');
                if (lastSpace > 10) { // Only cut at space if it's not too early
                    title = title.substring(0, lastSpace);
                }
                title += '...';
            }
            createSidebarItem(title);
        }
    }

    // User Profile Interaction
    const userProfile = document.getElementById('userProfile');
    if (userProfile) {
        userProfile.addEventListener('click', () => {
            userProfile.classList.toggle('active');
            
            // Optional: Auto-remove after a short animation period if it's just a pulse
            // setTimeout(() => userProfile.classList.remove('active'), 1000);
        });
    }

    sendBtn.addEventListener('click', sendMessage);

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Element selection for file attachment
    const fileInput = document.getElementById('fileInput');
    const attachBtn = document.getElementById('attachBtn');
    const filePreviewArea = document.getElementById('filePreviewArea');
    let attachedFiles = [];

    if (attachBtn && fileInput) {
        attachBtn.addEventListener('click', () => {
            fileInput.click();
        });

        fileInput.addEventListener('change', (e) => {
            const files = Array.from(e.target.files);
            files.forEach(file => {
                if (!attachedFiles.some(f => f.name === file.name)) {
                    attachedFiles.push(file);
                    addFileChip(file);
                }
            });
            fileInput.value = '';
        });
    }

    function addFileChip(file) {
        const chip = document.createElement('div');
        chip.className = 'file-chip';
        chip.innerHTML = `
            <span>${file.name}</span>
            <button class="remove-file-btn" title="Hapus">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="12" x2="18" y2="12"></line>
                </svg>
            </button>
        `;

        chip.querySelector('.remove-file-btn').addEventListener('click', () => {
            attachedFiles = attachedFiles.filter(f => f.name !== file.name);
            chip.remove();
        });

        filePreviewArea.appendChild(chip);
    }

    // Zon Logic & Settings View Switching & Nav Active State
    const zonLogicLink = document.getElementById('zonLogicLink');
    const settingsLink = document.getElementById('settingsLink');
    const zonLogicArea = document.getElementById('zonLogicArea');
    const settingsArea = document.getElementById('settingsArea');
    const btnBackSettings = document.getElementById('btnBackSettings');
    const promptColumn = document.querySelector('.prompt-column');
    
    // Helper to un-focus chat items
    function clearActiveChatItems() {
        document.querySelectorAll('.chat-item').forEach(el => el.classList.remove('active'));
    }

    // Helper to un-focus nav items
    function clearActiveNavItems() {
        if(zonLogicLink) zonLogicLink.classList.remove('active-nav');
        if(settingsLink) settingsLink.classList.remove('active-nav');
    }

    function showZonLogic() {
        if (chatArea) chatArea.style.display = 'none';
        if (promptColumn) promptColumn.style.display = 'none';
        if (settingsArea) settingsArea.style.display = 'none';
        if (zonLogicArea) zonLogicArea.style.display = 'flex';
        
        clearActiveChatItems();
        clearActiveNavItems();
        if(zonLogicLink) zonLogicLink.classList.add('active-nav');
    }

    function showSettingsView() {
        if (chatArea) chatArea.style.display = 'none';
        if (promptColumn) promptColumn.style.display = 'none';
        if (zonLogicArea) zonLogicArea.style.display = 'none';
        if (settingsArea) settingsArea.style.display = 'flex';
        
        clearActiveChatItems();
        clearActiveNavItems();
        if(settingsLink) settingsLink.classList.add('active-nav');
    }

    function showChatView() {
        if (chatArea) chatArea.style.display = 'flex';
        if (promptColumn) promptColumn.style.display = 'block'; 
        if (zonLogicArea) zonLogicArea.style.display = 'none';
        if (settingsArea) settingsArea.style.display = 'none';
        clearActiveNavItems(); // When in chat, none of the system nav links should be active
    }

    // Profile Dropdown Logic
    const userProfileBtn = document.getElementById('userProfile');
    const profileDropdown = document.getElementById('profileDropdown');

    if (userProfileBtn && profileDropdown) {
        userProfileBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent document click from immediately closing it
            const isVisible = profileDropdown.style.display === 'block';
            profileDropdown.style.display = isVisible ? 'none' : 'block';
        });

        // Close dropdown when clicking anywhere else
        document.addEventListener('click', (e) => {
            if (!profileDropdown.contains(e.target) && e.target !== userProfileBtn) {
                profileDropdown.style.display = 'none';
            }
        });
    }

    if (zonLogicLink) {
        zonLogicLink.addEventListener('click', (e) => {
            e.preventDefault();
            showZonLogic();
            if (profileDropdown) profileDropdown.style.display = 'none'; // Close dropdown on nav
        });
    }
    
    if (settingsLink) {
        settingsLink.addEventListener('click', (e) => {
            e.preventDefault();
            showSettingsView();
            if (profileDropdown) profileDropdown.style.display = 'none'; // Close dropdown on nav
        });
    }

    // Direct Settings link from profile dropdown
    const menuSettings = document.getElementById('menuSettings');
    if (menuSettings) {
        menuSettings.addEventListener('click', (e) => {
            e.preventDefault();
            showSettingsView();
            if (profileDropdown) profileDropdown.style.display = 'none';
        });
    }

    if (btnBackSettings) {
        btnBackSettings.addEventListener('click', (e) => {
            e.preventDefault();
            showChatView();
        });
    }

    // Hook into new chat button to show chat view
    if (newChatBtn) {
        newChatBtn.addEventListener('click', () => {
            showChatView();
        });
    }

    // Make sure clicking a chat item switches back to chat view
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.attributeName === 'class') {
                const target = mutation.target;
                if (target.classList.contains('chat-item') && target.classList.contains('active')) {
                    showChatView();
                }
            }
        });
    });

    const activeChatList = document.getElementById('activeChatList');
    if(activeChatList) {
        observer.observe(activeChatList, { attributes: true, subtree: true, attributeFilter: ['class'] });
    }

});
