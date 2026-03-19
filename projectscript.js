document.addEventListener('DOMContentLoaded', () => {
    
    // --- SUPABASE CONFIG ---
    const SUPABASE_URL = 'https://ejoqircobmulsxqxyrha.supabase.co';
    const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVqb3FpcmNvYm11bHN4cXh5cmhhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg4MDcwNjQsImV4cCI6MjA4NDM4MzA2NH0.Yz7yv-CuH0j4Es0J_zVJTZFElhBy3-hBfiIrCZSug3w';
    const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

    let currentUser = null;
    let isAdmin = false;
    let isHeadAdmin = false;
    let isChatMuted = false;
    
    // Intervals & Signatures for Smart Refresh
    let chatInterval = null;
    let adminInterval = null;
    let lastChatDataSignature = ""; 
    let lastReqSig = "";
    let lastUserSig = "";
    let lastRoleSig = "";

    let currentLang = localStorage.getItem('user_lang') || 'en';

    // --- TRANSLATIONS ---
    const translations = {
        en: {
            welcome_back: "Welcome Back",
            login_subtitle: "Login to access dashboard",
            login: "Login",
            no_account: "No account?",
            register: "Register",
            create_account: "Create Account",
            register_subtitle: "Register & confirm email",
            have_account: "Have account?",
            settings: "Settings",
            language: "Language",
            logout: "Logout",
            roles: "Roles",
            requests: "Requests",
            user_management: "User Management",
            tasks: "Tasks",
            add: "Add",
            progress: "Progress",
            quick_notes: "Quick Notes",
            global_chat: "Global Chat",
            weather_in: "Weather in",
            edit_msg: "Edit Message",
            save: "Save",
            cancel: "Cancel",
            select_lang: "Select Language",
            close: "Close",
            user_settings: "User Settings",
            profile_picture: "Profile Picture",
            upload_pc: "Upload from PC",
            or_paste_url: "OR PASTE URL",
            username: "Username",
            email: "Email Address",
            new_password: "New Password (Optional)",
            save_changes: "Save Changes",
            chat_muted_global: "Chat is globally muted",
            you_muted: "You are muted",
            type_message: "Type a message...",
            message_blocked: "Message blocked: Chat is muted or you are muted.",
            social: "Social",
            productivity: "Productivity",
            profile: "Profile"
        },
        nl: {
            welcome_back: "Welkom Terug",
            login_subtitle: "Log in voor toegang",
            login: "Inloggen",
            no_account: "Geen account?",
            register: "Registreren",
            create_account: "Maak Account",
            register_subtitle: "Registreer & bevestig email",
            have_account: "Heb je al een account?",
            settings: "Instellingen",
            language: "Taal",
            logout: "Uitloggen",
            roles: "Rollen",
            requests: "Verzoeken",
            user_management: "Gebruikersbeheer",
            tasks: "Taken",
            add: "Toevoegen",
            progress: "Voortgang",
            quick_notes: "Notities",
            global_chat: "Wereldwijde Chat",
            weather_in: "Weer in",
            edit_msg: "Bericht Bewerken",
            save: "Opslaan",
            cancel: "Annuleren",
            select_lang: "Selecteer Taal",
            close: "Sluiten",
            user_settings: "Gebruikersinstellingen",
            profile_picture: "Profielfoto",
            upload_pc: "Uploaden van PC",
            or_paste_url: "OF PLAK URL",
            username: "Gebruikersnaam",
            email: "Email Adres",
            new_password: "Nieuw Wachtwoord (Optioneel)",
            save_changes: "Opslaan",
            chat_muted_global: "Chat is volledig gedempt",
            you_muted: "Je bent gedempt",
            type_message: "Typ een bericht...",
            message_blocked: "Bericht geblokkeerd: Chat is gedempt of jij bent gedempt.",
            social: "Sociaal",
            productivity: "Productiviteit",
            profile: "Profiel"
        },
        zh: {
            welcome_back: "欢迎回来",
            login_subtitle: "登录以访问仪表板",
            login: "登录",
            no_account: "没有账号？",
            register: "注册",
            create_account: "创建账号",
            register_subtitle: "注册并确认电子邮件",
            have_account: "已有账号？",
            settings: "设置",
            language: "语言",
            logout: "退出",
            roles: "角色",
            requests: "请求",
            user_management: "用户管理",
            tasks: "任务",
            add: "添加",
            progress: "进度",
            quick_notes: "速记",
            global_chat: "全球聊天",
            weather_in: "天气在",
            edit_msg: "编辑消息",
            save: "保存",
            cancel: "取消",
            select_lang: "选择语言",
            close: "关闭",
            user_settings: "用户设置",
            profile_picture: "个人头像",
            upload_pc: "从电脑上传",
            or_paste_url: "或粘贴URL",
            username: "用户名",
            email: "电子邮件",
            new_password: "新密码（可选）",
            save_changes: "保存更改",
            chat_muted_global: "聊天已全局静音",
            you_muted: "你已被禁言",
            type_message: "输入消息...",
            message_blocked: "消息被阻止：聊天已静音或你被禁言.",
            social: "社交",
            productivity: "生产力",
            profile: "个人资料"
        },
        ja: {
            welcome_back: "お帰りなさい",
            login_subtitle: "ダッシュボードにアクセスするにはログインしてください",
            login: "ログイン",
            no_account: "アカウントをお持ちでないですか？",
            register: "登録",
            create_account: "アカウント作成",
            register_subtitle: "登録してメールを確認",
            have_account: "アカウントをお持ちですか？",
            settings: "設定",
            language: "言語",
            logout: "ログアウト",
            roles: "役割",
            requests: "リクエスト",
            user_management: "ユーザー管理",
            tasks: "タスク",
            add: "追加",
            progress: "進捗",
            quick_notes: "クイックメモ",
            global_chat: "グローバルチャット",
            weather_in: "天気：",
            edit_msg: "メッセージを編集",
            save: "保存",
            cancel: "キャンセル",
            select_lang: "言語を選択",
            close: "閉じる",
            user_settings: "ユーザー設定",
            profile_picture: "プロフィール写真",
            upload_pc: "PCからアップロード",
            or_paste_url: "またはURLを貼り付け",
            username: "ユーザー名",
            email: "メールアドレス",
            new_password: "新しいパスワード（任意）",
            save_changes: "変更を保存",
            chat_muted_global: "チャットは現在ミュートされています",
            you_muted: "あなたはミュートされています",
            type_message: "メッセージを入力...",
            message_blocked: "メッセージがブロックされました。",
            social: "ソーシャル",
            productivity: "生産性",
            profile: "プロフィール"
        },
        de: {
            welcome_back: "Willkommen zurück",
            login_subtitle: "Anmelden für Dashboard-Zugriff",
            login: "Anmelden",
            no_account: "Kein Konto?",
            register: "Registrieren",
            create_account: "Konto erstellen",
            register_subtitle: "Registrieren & Email bestätigen",
            have_account: "Bereits registriert?",
            settings: "Einstellungen",
            language: "Sprache",
            logout: "Abmelden",
            roles: "Rollen",
            requests: "Anfragen",
            user_management: "Benutzerverwaltung",
            tasks: "Aufgaben",
            add: "Hinzufügen",
            progress: "Fortschritt",
            quick_notes: "Notizen",
            global_chat: "Globaler Chat",
            weather_in: "Wetter in",
            edit_msg: "Nachricht bearbeiten",
            save: "Speichern",
            cancel: "Abbrechen",
            select_lang: "Sprache wählen",
            close: "Schließen",
            user_settings: "Benutzereinstellungen",
            profile_picture: "Profilbild",
            upload_pc: "Vom PC hochladen",
            or_paste_url: "ODER URL EINFÜGEN",
            username: "Benutzername",
            email: "Email-Adresse",
            new_password: "Neues Passwort (Optional)",
            save_changes: "Änderungen speichern",
            chat_muted_global: "Chat ist global stummgeschaltet",
            you_muted: "Du bist stummgeschaltet",
            type_message: "Nachricht eingeben...",
            message_blocked: "Nachricht blockiert: Chat ist aus oder du bist stumm.",
            social: "Soziales",
            productivity: "Produktivität",
            profile: "Profil"
        },
        fr: {
            welcome_back: "Bon retour",
            login_subtitle: "Connectez-vous pour accéder",
            login: "Connexion",
            no_account: "Pas de compte ?",
            register: "S'inscrire",
            create_account: "Créer un compte",
            register_subtitle: "S'inscrire & confirmer l'email",
            have_account: "Déjà un compte ?",
            settings: "Paramètres",
            language: "Langue",
            logout: "Déconnexion",
            roles: "Rôles",
            requests: "Demandes",
            user_management: "Gestion utilisateurs",
            tasks: "Tâches",
            add: "Ajouter",
            progress: "Progrès",
            quick_notes: "Notes rapides",
            global_chat: "Chat Global",
            weather_in: "Météo à",
            edit_msg: "Modifier le message",
            save: "Sauvegarder",
            cancel: "Annuler",
            select_lang: "Choisir la langue",
            close: "Fermer",
            user_settings: "Paramètres utilisateur",
            profile_picture: "Photo de profil",
            upload_pc: "Télécharger du PC",
            or_paste_url: "OU COLLER L'URL",
            username: "Nom d'utilisateur",
            email: "Adresse Email",
            new_password: "Nouveau mot de passe (Optionnel)",
            save_changes: "Sauvegarder les modifications",
            chat_muted_global: "Le chat est globalement muet",
            you_muted: "Vous êtes muet",
            type_message: "Écrivez un message...",
            message_blocked: "Message bloqué.",
            social: "Social",
            productivity: "Productivité",
            profile: "Profil"
        },
        es: {
            welcome_back: "Bienvenido de nuevo",
            login_subtitle: "Inicia sesión para acceder",
            login: "Entrar",
            no_account: "¿Sin cuenta?",
            register: "Registrarse",
            create_account: "Crear cuenta",
            register_subtitle: "Regístrate y confirma email",
            have_account: "¿Ya tienes cuenta?",
            settings: "Ajustes",
            language: "Idioma",
            logout: "Salir",
            roles: "Roles",
            requests: "Solicitudes",
            user_management: "Gestión de usuarios",
            tasks: "Tareas",
            add: "Añadir",
            progress: "Progreso",
            quick_notes: "Notas rápidas",
            global_chat: "Chat Global",
            weather_in: "Tiempo en",
            edit_msg: "Editar mensaje",
            save: "Guardar",
            cancel: "Cancelar",
            select_lang: "Seleccionar idioma",
            close: "Cerrar",
            user_settings: "Ajustes de usuario",
            profile_picture: "Foto de perfil",
            upload_pc: "Subir desde PC",
            or_paste_url: "O PEGAR URL",
            username: "Nombre de usuario",
            email: "Correo electrónico",
            new_password: "Nueva contraseña (Opcional)",
            save_changes: "Guardar cambios",
            chat_muted_global: "El chat está silenciado globalmente",
            you_muted: "Estás silenciado",
            type_message: "Escribe un mensaje...",
            message_blocked: "Mensaje bloqueado.",
            social: "Social",
            productivity: "Productividad",
            profile: "Perfil"
        }
    };

    function applyTranslations(lang) {
        currentLang = lang;
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if(translations[lang][key]) el.innerText = translations[lang][key];
        });
        updateChatUI();
    }

    // --- ELEMENTS ---
    const loginScreen = document.getElementById('login-screen');
    const pendingScreen = document.getElementById('pending-screen');
    const pausedScreen = document.getElementById('paused-screen'); 
    const userDisplay = document.getElementById('user-display');
    const usernameSpan = document.getElementById('widget-username');
    const userPfpImg = document.getElementById('widget-pfp');
    const defaultUserIcon = document.getElementById('widget-default-icon');
    
    // Widget Buttons
    const settingsBtn = document.getElementById('widget-settings-btn');
    const logoutBtn = document.getElementById('widget-logout-btn');
    const langBtn = document.getElementById('widget-lang-btn');

    // Modals
    const settingsModal = document.getElementById('settings-modal');
    const closeSettingsBtn = document.getElementById('close-settings-btn');
    const saveSettingsBtn = document.getElementById('save-settings-btn');
    const settingsMsg = document.getElementById('settings-msg');
    
    const confirmModal = document.getElementById('custom-confirm-modal');
    const confirmTitle = document.getElementById('confirm-title');
    const confirmDesc = document.getElementById('confirm-desc');
    const confirmYesBtn = document.getElementById('confirm-yes-btn');
    const confirmNoBtn = document.getElementById('confirm-no-btn');

    const editMsgModal = document.getElementById('custom-edit-modal');
    const editMsgInput = document.getElementById('custom-edit-input');
    const saveEditBtn = document.getElementById('edit-save-btn');
    const cancelEditBtn = document.getElementById('edit-cancel-btn');

    // Admin Edit User Modal
    const adminEditModal = document.getElementById('admin-edit-modal');
    const adminEditUserBtn = document.getElementById('admin-save-user-btn');
    const adminCancelUserBtn = document.getElementById('admin-cancel-user-btn');
    const adminEditUsername = document.getElementById('admin-edit-username');
    const adminEditEmail = document.getElementById('admin-edit-email');
    const adminEditPassword = document.getElementById('admin-edit-password');

    // File Sharing Elements
    const fileUploadModal = document.getElementById('file-upload-modal');
    const uploadFileBtn = document.getElementById('upload-file-btn');
    const shareFileInput = document.getElementById('share-file-input');
    const shareFileRecipient = document.getElementById('share-file-recipient');
    const confirmUploadBtn = document.getElementById('confirm-upload-btn');
    const cancelUploadBtn = document.getElementById('cancel-upload-btn');
    const fileList = document.getElementById('file-list');
    const fileTabs = document.querySelectorAll('.file-tab');
    let currentFileTab = 'public';

    const languageModal = document.getElementById('language-modal');
    const closeLangBtn = document.getElementById('close-lang-btn');
    const langOptions = document.querySelectorAll('.lang-option');
    
    // Inputs
    const setAvatarUrl = document.getElementById('set-avatar-url');
    const setUsername = document.getElementById('set-username');
    const setEmail = document.getElementById('set-email');
    const setPassword = document.getElementById('set-password');
    const pfpPreview = document.getElementById('settings-pfp-preview');

    const adminWidget = document.getElementById('card-admin');
    const headAdminWidget = document.getElementById('card-head-admin');
    const mutedWidget = document.getElementById('card-muted');
    
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');
    const sendChatBtn = document.getElementById('send-chat-btn');
    const muteChatBtn = document.getElementById('mute-chat-btn');
    const chatControls = document.getElementById('chat-controls');
    const chatPinnedArea = document.getElementById('chat-pinned-area');
    const chatRecipientSelect = document.getElementById('chat-recipient-select');

    const loginForm = document.getElementById('login-form');
    const regForm = document.getElementById('register-form');
    const loginErr = document.getElementById('login-error');
    const regErr = document.getElementById('reg-error');

    // --- TOAST NOTIFICATION SYSTEM ---
    function showToast(message, isError = false) {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = isError ? 'toast error' : 'toast success';
        toast.innerHTML = `<i class="${isError ? 'fa-solid fa-circle-exclamation' : 'fa-solid fa-circle-check'}"></i> ${message}`;
        
        container.appendChild(toast);

        // Remove after 3 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // --- CUSTOM MODAL HELPERS ---
    function openConfirmModal(text, desc, onConfirm) {
        confirmTitle.innerText = text;
        confirmDesc.innerText = desc || "";
        confirmModal.classList.remove('hidden');
        
        // Clone buttons to remove old listeners
        const newYesBtn = confirmYesBtn.cloneNode(true);
        const newNoBtn = confirmNoBtn.cloneNode(true);
        confirmYesBtn.parentNode.replaceChild(newYesBtn, confirmYesBtn);
        confirmNoBtn.parentNode.replaceChild(newNoBtn, confirmNoBtn);

        newYesBtn.addEventListener('click', () => {
            confirmModal.classList.add('hidden');
            onConfirm();
        });
        
        newNoBtn.addEventListener('click', () => {
            confirmModal.classList.add('hidden');
        });
    }

    function openEditModal(currentText, onSave) {
        editMsgInput.value = currentText;
        editMsgModal.classList.remove('hidden');
        editMsgInput.focus();

        const newSaveBtn = saveEditBtn.cloneNode(true);
        const newCancelBtn = cancelEditBtn.cloneNode(true);
        saveEditBtn.parentNode.replaceChild(newSaveBtn, saveEditBtn);
        cancelEditBtn.parentNode.replaceChild(newCancelBtn, cancelEditBtn);

        newSaveBtn.addEventListener('click', () => {
            if(editMsgInput.value.trim() !== "") {
                editMsgModal.classList.add('hidden');
                onSave(editMsgInput.value);
            }
        });

        newCancelBtn.addEventListener('click', () => {
            editMsgModal.classList.add('hidden');
        });
    }

    function openLanguageModal() {
        languageModal.classList.remove('hidden');
    }

    // --- FILE SHARING LOGIC ---
    if(uploadFileBtn) uploadFileBtn.addEventListener('click', () => { fileUploadModal.classList.remove('hidden'); });
    if(cancelUploadBtn) cancelUploadBtn.addEventListener('click', () => { fileUploadModal.classList.add('hidden'); });

    if(confirmUploadBtn) confirmUploadBtn.addEventListener('click', async () => {
        const file = shareFileInput.files[0];
        const recipient = shareFileRecipient.value;
        if(!file) return showToast("Select a file!", true);

        confirmUploadBtn.innerText = "Uploading...";
        try {
            const fileName = `${Date.now()}_${file.name}`;
            // Upload to Storage
            const { error: uploadErr } = await supabase.storage.from('uploads').upload(fileName, file);
            if(uploadErr) throw uploadErr;

            // Get Public URL
            const { data: publicUrlData } = supabase.storage.from('uploads').getPublicUrl(fileName);
            
            // Insert into Database
            const { error: dbErr } = await supabase.from('shared_files').insert([{
                uploader_id: currentUser.id,
                uploader_name: currentUser.username,
                file_name: file.name,
                file_url: publicUrlData.publicUrl,
                is_public: recipient === 'public',
                target_user_id: recipient === 'public' ? null : recipient
            }]);
            
            if(dbErr) throw dbErr;

            showToast("File uploaded!");
            fileUploadModal.classList.add('hidden');
            loadFiles();
        } catch(err) {
            showToast("Upload failed: " + err.message, true);
        } finally {
            confirmUploadBtn.innerText = "Upload";
            shareFileInput.value = "";
        }
    });

    fileTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            fileTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFileTab = tab.getAttribute('data-tab');
            loadFiles();
        });
    });

    async function loadFiles() {
        if(!currentUser) return;
        let query = supabase.from('shared_files').select('*').order('created_at', {ascending:false});
        
        if (currentFileTab === 'public') {
            query = query.eq('is_public', true);
        } else {
            // Private: Files sent TO me OR uploaded BY me (that are private)
            query = query.eq('is_public', false).or(`target_user_id.eq.${currentUser.id},uploader_id.eq.${currentUser.id}`);
        }

        const { data, error } = await query;
        fileList.innerHTML = '';
        if(!data || data.length === 0) {
            fileList.innerHTML = '<li style="text-align:center; opacity:0.5; padding:10px;">No files found</li>';
            return;
        }

        data.forEach(file => {
            const li = document.createElement('li');
            li.className = 'file-item';
            
            let metaText = `by ${file.uploader_name}`;
            if(!file.is_public && file.uploader_id === currentUser.id) metaText += " (Sent)";
            if(!file.is_public && file.target_user_id === currentUser.id) metaText += " (Received)";

            li.innerHTML = `
                <div style="display:flex; align-items:center; overflow:hidden;">
                    <i class="fa-solid fa-file" style="margin-right:8px; opacity:0.7;"></i>
                    <div style="display:flex; flex-direction:column; overflow:hidden;">
                        <a href="${file.file_url}" target="_blank">${file.file_name}</a>
                        <span class="file-meta">${metaText}</span>
                    </div>
                </div>
            `;

            // Allow delete if I uploaded it
            if(file.uploader_id === currentUser.id || isAdmin) {
                const delBtn = document.createElement('button');
                delBtn.className = 'delete-file-btn';
                delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
                delBtn.onclick = async () => {
                    if(confirm("Delete file?")) {
                        await supabase.from('shared_files').delete().eq('id', file.id);
                        loadFiles();
                    }
                };
                li.appendChild(delBtn);
            }
            fileList.appendChild(li);
        });
    }

    // --- RECIPIENT LIST POPULATION ---
    async function loadUsersForDropdowns() {
        const { data } = await supabase.from('profiles').select('id, username').order('username');
        if(!data) return;

        // Chat Dropdown
        chatRecipientSelect.innerHTML = '<option value="global">🌍 Everyone</option>';
        // File Share Dropdown
        shareFileRecipient.innerHTML = '<option value="public">🌍 Everyone (Public)</option>';

        data.forEach(u => {
            if(u.id === currentUser.id) return; // Don't DM myself
            
            const chatOpt = document.createElement('option');
            chatOpt.value = u.id;
            chatOpt.innerText = `👤 ${u.username}`;
            chatRecipientSelect.appendChild(chatOpt);

            const fileOpt = document.createElement('option');
            fileOpt.value = u.id;
            fileOpt.innerText = `👤 ${u.username}`;
            shareFileRecipient.appendChild(fileOpt);
        });
    }

    // --- ADMIN EDIT MODAL LOGIC ---
    let editingUser = null;

    function openAdminEditModal(user) {
        editingUser = user;
        adminEditUsername.value = user.username || "";
        // We can only show email if it's in the profiles table. 
        adminEditEmail.value = user.email || ""; 
        adminEditPassword.value = ""; 
        adminEditModal.classList.remove('hidden');
    }

    if(adminCancelUserBtn) {
        adminCancelUserBtn.addEventListener('click', () => {
            adminEditModal.classList.add('hidden');
            editingUser = null;
        });
    }

    if(adminEditUserBtn) {
        adminEditUserBtn.addEventListener('click', async () => {
            if(!editingUser) return;
            
            const newUsername = adminEditUsername.value.trim();
            const newEmail = adminEditEmail.value.trim();
            const newPass = adminEditPassword.value;

            // Prepare Update Object for 'profiles' table
            const updates = { username: newUsername };
            
            try {
                // 1. Update Profile Data
                const { error } = await supabase.from('profiles').update(updates).eq('id', editingUser.id);
                if(error) throw error;
                
                // 2. FORCE UPDATE PASSWORD 
                if (newPass) {
                    const { error: rpcError } = await supabase.rpc('update_user_password_by_admin', { 
                        target_user_id: editingUser.id, 
                        new_password: newPass 
                    });
                    if (rpcError) throw rpcError;
                }

                // 3. FORCE UPDATE EMAIL
                if (newEmail && newEmail !== editingUser.email) {
                    const { error: emailRpcError } = await supabase.rpc('update_user_email_by_admin', { 
                        target_user_id: editingUser.id, 
                        new_email: newEmail 
                    });
                    if (emailRpcError) throw emailRpcError;
                }

                showToast(`User ${newUsername} updated successfully!`);
                adminEditModal.classList.add('hidden');
                loadManageUsers(); 
            } catch(err) {
                showToast("Update failed: " + err.message, true);
            }
        });
    }

    // --- AUTH LOGIC ---
    document.getElementById('show-register').addEventListener('click', () => { loginForm.classList.add('hidden'); regForm.classList.remove('hidden'); regErr.innerText = ''; });
    document.getElementById('show-login').addEventListener('click', () => { regForm.classList.add('hidden'); loginForm.classList.remove('hidden'); loginErr.innerText = ''; });
    document.getElementById('pending-back-btn').addEventListener('click', () => { pendingScreen.classList.add('hidden'); loginScreen.classList.remove('hidden'); });
    
    // Paused Screen Back Button
    if(document.getElementById('paused-ack-btn')) {
        document.getElementById('paused-ack-btn').addEventListener('click', () => {
             pausedScreen.classList.add('hidden');
             loginScreen.classList.remove('hidden');
             window.location.reload(); 
        });
    }
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => { 
            if(chatInterval) clearInterval(chatInterval);
            if(adminInterval) clearInterval(adminInterval);
            await supabase.auth.signOut(); 
            window.location.reload(); 
        });
    }

    if (langBtn) {
        langBtn.addEventListener('click', openLanguageModal);
    }

    if (closeLangBtn) {
        closeLangBtn.addEventListener('click', () => languageModal.classList.add('hidden'));
    }

    langOptions.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.getAttribute('data-lang');
            localStorage.setItem('user_lang', lang);
            applyTranslations(lang);
            let langName = 'English';
            if(lang==='nl') langName='Nederlands';
            if(lang==='zh') langName='中文';
            if(lang==='ja') langName='日本語';
            if(lang==='de') langName='Deutsch';
            if(lang==='fr') langName='Français';
            if(lang==='es') langName='Español';
            showToast(`Language switched to ${langName}`);
            languageModal.classList.add('hidden');
        });
    });

    // --- SETTINGS LOGIC ---
    function openSettings() {
        if(!currentUser) return;
        setUsername.value = currentUser.username || "";
        setAvatarUrl.value = currentUser.avatar_url || "";
        setPassword.value = ""; 
        supabase.auth.getUser().then(({data}) => {
            if(data?.user) setEmail.value = data.user.email;
        });
        updatePfpPreview(currentUser.avatar_url);
        settingsModal.classList.remove('hidden');
        settingsMsg.style.display = 'none';

        // --- INJECT DELETE ACCOUNT BUTTON ---
        const settingsBody = document.querySelector('.settings-body');
        let dangerZone = document.getElementById('danger-zone-area');
        
        if (!dangerZone) {
            dangerZone = document.createElement('div');
            dangerZone.id = 'danger-zone-area';
            dangerZone.className = 'danger-zone'; 
            dangerZone.innerHTML = `
                <div class="danger-zone-title">Danger Zone</div>
                <button id="delete-my-account-btn" class="delete-account-btn">
                    <i class="fa-solid fa-trash"></i> Delete My Account
                </button>
            `;
            settingsBody.appendChild(dangerZone);

            document.getElementById('delete-my-account-btn').addEventListener('click', () => {
                openConfirmModal("DELETE ACCOUNT?", "Are you sure? This will delete your account permanently. This cannot be undone.", async () => {
                    try {
                        const { error } = await supabase.from('profiles').delete().eq('id', currentUser.id);
                        if (error) throw error;
                        await supabase.auth.signOut();
                        window.location.reload();
                    } catch (err) {
                        showToast("Error deleting account: " + err.message, true);
                    }
                });
            });
        }
    }

    function updatePfpPreview(url) {
        if(url) {
            pfpPreview.src = url;
        } else {
            pfpPreview.src = "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y";
        }
    }

    setAvatarUrl.addEventListener('input', (e) => updatePfpPreview(e.target.value));

    if(settingsBtn) settingsBtn.addEventListener('click', openSettings);
    if(closeSettingsBtn) closeSettingsBtn.addEventListener('click', () => settingsModal.classList.add('hidden'));

    if(saveSettingsBtn) {
        saveSettingsBtn.addEventListener('click', async () => {
            saveSettingsBtn.innerText = "Saving...";
            settingsMsg.style.display = 'none';

            const newUsername = setUsername.value.trim();
            const newAvatar = setAvatarUrl.value.trim();
            const newEmail = setEmail.value.trim();
            const newPass = setPassword.value;

            try {
                const updates = { username: newUsername, avatar_url: newAvatar };
                const { error: profileError } = await supabase.from('profiles').update(updates).eq('id', currentUser.id);
                if (profileError) throw profileError;

                const authUpdates = {};
                if (newEmail) authUpdates.email = newEmail;
                if (newPass) authUpdates.password = newPass;

                if (Object.keys(authUpdates).length > 0) {
                    const { error: authError } = await supabase.auth.updateUser(authUpdates);
                    if (authError) throw authError;
                }

                currentUser.username = newUsername;
                currentUser.avatar_url = newAvatar;
                
                usernameSpan.innerText = newUsername;
                if (newAvatar) {
                    userPfpImg.src = newAvatar;
                    userPfpImg.style.display = 'block';
                    defaultUserIcon.style.display = 'none';
                } else {
                    userPfpImg.style.display = 'none';
                    defaultUserIcon.style.display = 'block';
                }

                settingsModal.classList.add('hidden');
                showToast("Settings saved successfully!");

            } catch (err) {
                settingsMsg.innerText = "Error: " + err.message;
                settingsMsg.style.display = 'block';
            } finally {
                saveSettingsBtn.innerText = "Save Changes";
            }
        });
    }

    // --- FILE UPLOAD LOGIC ---
    const uploadPfpBtn = document.getElementById('upload-pfp-btn');
    const pfpFileInput = document.getElementById('pfp-upload-input');

    if (uploadPfpBtn && pfpFileInput) {
        uploadPfpBtn.addEventListener('click', () => {
            pfpFileInput.click();
        });

        pfpFileInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            if (!file.type.startsWith('image/')) {
                showToast("Please select an image file.", true);
                return;
            }
            
            if (file.size > 2 * 1024 * 1024) {
                showToast("File is too big! Max 2MB.", true);
                return;
            }

            const originalText = uploadPfpBtn.innerHTML;
            uploadPfpBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Uploading...';
            uploadPfpBtn.disabled = true;

            try {
                const fileExt = file.name.split('.').pop();
                const fileName = `${currentUser.id}_${Date.now()}.${fileExt}`;
                const filePath = `${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('avatars')
                    .upload(filePath, file);

                if (uploadError) throw uploadError;

                const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
                const publicUrl = data.publicUrl;

                setAvatarUrl.value = publicUrl;
                updatePfpPreview(publicUrl);
                
                showToast("Image uploaded! Click 'Save Changes' to apply.");

            } catch (error) {
                console.error("Upload Error:", error);
                showToast("Upload failed: " + error.message, true);
            } finally {
                uploadPfpBtn.innerHTML = originalText;
                uploadPfpBtn.disabled = false;
                pfpFileInput.value = ''; 
            }
        });
    }

    document.getElementById('register-btn').addEventListener('click', async () => {
        const user = document.getElementById('reg-user').value.trim();
        const email = document.getElementById('reg-email').value.trim();
        const pass = document.getElementById('reg-pass').value;
        const confirm = document.getElementById('reg-confirm').value;
        if (!user || !email || !pass) { regErr.innerText = "All fields required"; return; }
        if (pass !== confirm) { regErr.innerText = "Passwords do not match"; return; }
        const { data, error } = await supabase.auth.signUp({ email, password: pass, options: { data: { username: user } } });
        if (error) regErr.innerText = error.message;
        else if (data.user && !data.session) { regErr.innerText = "Success! Confirm email."; regErr.classList.add('success-msg'); }
        else checkApproval(data.user.id);
    });

    document.getElementById('login-btn').addEventListener('click', async () => {
        const input = document.getElementById('login-input').value.trim();
        const pass = document.getElementById('login-pass').value;
        document.getElementById('login-error').innerText = "Verifying...";
        const { data, error } = await supabase.auth.signInWithPassword({ email: input, password: pass });
        if (error) document.getElementById('login-error').innerText = error.message;
        else checkApproval(data.user.id);
    });

    // --- CHECK APPROVAL (Login + Pause Logic) ---
    async function checkApproval(userId) {
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', userId).single();
        
        // --- PAUSE CHECK ---
        if (profile && profile.is_paused) {
            await supabase.auth.signOut();
            loginScreen.classList.add('hidden');
            pendingScreen.classList.add('hidden');
            pausedScreen.classList.remove('hidden'); 
            return;
        }

        if (profile && profile.is_approved) {
            currentUser = profile;
            isAdmin = profile.is_admin;
            isHeadAdmin = profile.is_head_admin;
            
            loginScreen.classList.add('hidden');
            // Populate the new widget instead of the old header
            usernameSpan.innerText = profile.username || "User";
            
            if (profile.avatar_url) {
                userPfpImg.src = profile.avatar_url;
                userPfpImg.style.display = 'block';
                defaultUserIcon.style.display = 'none';
            }

            // Apply translations AFTER login
            applyTranslations(currentLang);

            await loadLayout(profile.layout_config);

            loadTasks();
            initChat();
            loadNote();
            initDragAndDrop(); 
            initPauseListener();
            
            // --- INIT CALENDAR ---
            initCalendar();
            
            // --- INIT FEATURES ---
            loadUsersForDropdowns();
            loadFiles();
            
            // --- ADMIN INIT ---
            if (isAdmin) { 
                if(adminWidget) adminWidget.classList.remove('hidden'); 
                if(mutedWidget) mutedWidget.classList.remove('hidden');
                chatControls.classList.remove('hidden'); 
                
                // Initial Load
                loadAdminRequests(); 
                loadManageUsers(); 
                
                // --- SMART REFRESH INTERVAL (2 SECONDS) ---
                if (adminInterval) clearInterval(adminInterval);
                adminInterval = setInterval(() => {
                    loadAdminRequests();
                    loadManageUsers();
                    if(isHeadAdmin) loadHeadAdminUsers();
                }, 2000);
            }

            if (isHeadAdmin && headAdminWidget) { 
                headAdminWidget.classList.remove('hidden'); 
                loadHeadAdminUsers(); 
            }
        } else {
            await supabase.auth.signOut();
            loginScreen.classList.add('hidden');
            pendingScreen.classList.remove('hidden');
        }
    }

    // --- REAL-TIME PAUSE LISTENER ---
    function initPauseListener() {
        if(!currentUser) return;
        supabase.channel('my_pause_check')
            .on('postgres_changes', { 
                event: 'UPDATE', 
                schema: 'public', 
                table: 'profiles', 
                filter: `id=eq.${currentUser.id}` 
            }, async (payload) => {
                // If I become paused, log me out immediately
                if (payload.new.is_paused === true) {
                    await supabase.auth.signOut();
                    window.location.reload(); 
                }
            }).subscribe();
    }

    // --- DRAG AND DROP ---
    function initDragAndDrop() {
        const cards = document.querySelectorAll('.card[draggable="true"]');
        const columns = document.querySelectorAll('.grid-column');

        cards.forEach(card => {
            card.addEventListener('dragstart', () => {
                setTimeout(() => {
                    card.classList.add('dragging');
                    updateColumnVisibility(true); 
                }, 0);
            });
            card.addEventListener('dragend', () => {
                card.classList.remove('dragging');
                updateColumnVisibility(false); 
                saveLayout(); 
            });
        });

        columns.forEach(column => {
            column.addEventListener('dragover', e => {
                e.preventDefault();
                const afterElement = getDragAfterElement(column, e.clientY);
                const draggable = document.querySelector('.dragging');
                if (draggable) {
                    if (afterElement == null) column.appendChild(draggable);
                    else column.insertBefore(draggable, afterElement);
                }
            });
        });

        updateColumnVisibility(false);
    }

    function getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.card:not(.dragging)')];
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) return { offset: offset, element: child };
            else return closest;
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    // --- SMART COLUMN RESIZING ---
    function updateColumnVisibility(isDragging) {
        const cols = ['col-1', 'col-2', 'col-3', 'col-4'];
        let lastFilledIndex = -1;

        cols.forEach((id, index) => {
            const col = document.getElementById(id);
            if (col && col.querySelectorAll('.card').length > 0) {
                lastFilledIndex = index;
            }
        });

        let showUpToIndex = lastFilledIndex;
        if (isDragging) {
            showUpToIndex = lastFilledIndex + 1;
        }

        if (showUpToIndex < 0) showUpToIndex = 0;
        if (showUpToIndex > 3) showUpToIndex = 3;

        cols.forEach((id, index) => {
            const col = document.getElementById(id);
            if (col) {
                if (index <= showUpToIndex) {
                    col.classList.remove('hidden');
                } else {
                    col.classList.add('hidden');
                }
            }
        });
    }

    async function saveLayout() {
        if (!currentUser) return;
        updateColumnVisibility(false);

        const layout = {};
        document.querySelectorAll('.grid-column').forEach(col => {
            const cardIds = [...col.querySelectorAll('.card')].map(card => card.id);
            layout[col.id] = cardIds;
        });
        await supabase.from('profiles').update({ layout_config: layout }).eq('id', currentUser.id);
    }

    async function loadLayout(layoutConfig) {
        if (!layoutConfig || Object.keys(layoutConfig).length === 0) {
            updateColumnVisibility(false);
            return;
        }
        Object.keys(layoutConfig).forEach(colId => {
            const column = document.getElementById(colId);
            const cardIds = layoutConfig[colId];
            if (column && cardIds) {
                cardIds.forEach(cardId => {
                    const card = document.getElementById(cardId);
                    if (card) {
                        column.appendChild(card);
                        if(cardId === 'card-admin' || cardId === 'card-head-admin' || cardId === 'card-muted') card.classList.add('hidden');
                    }
                });
            }
        });
        updateColumnVisibility(false);
    }

    // --- CHAT SYSTEM (UPDATED) ---
    function initChat() {
        fetchMessages();
        checkChatSettings();
        if(chatInterval) clearInterval(chatInterval);
        chatInterval = setInterval(fetchMessages, 1000); 
        
        supabase.channel('main_loop')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'global_settings' }, checkChatSettings)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, fetchMessages)
            .subscribe();
            
        supabase.channel('my_profile')
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${currentUser.id}` }, (payload) => {
                currentUser.is_muted = payload.new.is_muted;
                updateChatUI();
            }).subscribe();
    }

    async function checkChatSettings() {
        const { data } = await supabase.from('global_settings').select('value').eq('key', 'chat_muted').single();
        if(data) {
            isChatMuted = data.value;
            updateChatUI();
        }
    }

    function updateChatUI() {
        chatInput.disabled = false;
        
        if (isChatMuted && !isAdmin) {
            chatInput.placeholder = translations[currentLang].chat_muted_global;
        } else if (currentUser && currentUser.is_muted) {
            chatInput.placeholder = translations[currentLang].you_muted;
        } else {
            chatInput.placeholder = translations[currentLang].type_message;
        }
        
        if (muteChatBtn) {
            if (isChatMuted) {
                muteChatBtn.innerHTML = '<i class="fa-solid fa-microphone-slash"></i>';
                muteChatBtn.classList.add('red-icon'); 
            } else {
                muteChatBtn.innerHTML = '<i class="fa-solid fa-microphone"></i>';
                muteChatBtn.classList.remove('red-icon'); 
            }
        }
    }

    if(muteChatBtn) {
        muteChatBtn.addEventListener('click', async () => { 
            if(isAdmin) { 
                isChatMuted = !isChatMuted;
                updateChatUI(); 
                const { error } = await supabase.from('global_settings').upsert({ key: 'chat_muted', value: isChatMuted });
                if(error) { 
                    isChatMuted = !isChatMuted; 
                    updateChatUI();
                    showToast("Error updating mute status", true);
                }
            }
        });
    }

    async function fetchMessages() {
        const { data, error } = await supabase.from('messages').select('*').order('created_at', {ascending: true}).limit(100);
        if(error || !data) return;

        const currentSignature = JSON.stringify(data);
        if (currentSignature === lastChatDataSignature) return;
        lastChatDataSignature = currentSignature;

        const isScrolledToBottom = chatMessages.scrollHeight - chatMessages.clientHeight <= chatMessages.scrollTop + 100;

        chatMessages.innerHTML = '';
        chatPinnedArea.innerHTML = '';
        chatPinnedArea.classList.add('hidden');

        // Client Side Filter for DMs
        const filtered = data.filter(msg => 
            msg.target_user_id === null || 
            msg.target_user_id === currentUser.id || 
            msg.user_id === currentUser.id
        );

        filtered.forEach(msg => renderMessage(msg));

        if(isScrolledToBottom) chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function getUsernameColor(username) {
        if(!username) return '#fff';
        let hash = 0;
        for (let i = 0; i < username.length; i++) { hash = username.charCodeAt(i) + ((hash << 5) - hash); }
        const c = (hash & 0x00FFFFFF).toString(16).toUpperCase();
        return '#' + "00000".substring(0, 6 - c.length) + c;
    }

    function formatTime(isoString) {
        if(!isoString) return "";
        const date = new Date(isoString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    function renderMessage(msg) {
        const div = document.createElement('div');
        div.className = 'chat-msg';
        
        let usernameDisplay = msg.username;
        let style = "";
        
        // Visual indicator for DMs
        if (msg.target_user_id) {
            style = "border-left: 3px solid #9b59b6; background: rgba(155, 89, 182, 0.1);";
            if (msg.user_id === currentUser.id) usernameDisplay += " (To Private)";
            else usernameDisplay += " (Private)";
        }

        const nameColor = getUsernameColor(msg.username);
        const timeStr = formatTime(msg.created_at);

        div.style = style;
        div.innerHTML = `<strong style="color:${nameColor}">${usernameDisplay}:</strong> <span class="msg-content">${msg.content}</span><span class="msg-time">${timeStr}</span>`;
        
        const actions = document.createElement('span');
        actions.style.float = "right";
        actions.style.display = "flex";
        actions.style.gap = "8px";

        const isMine = currentUser && msg.user_id === currentUser.id;

        // EDIT MESSAGE
        if (isMine) {
            const editBtn = document.createElement('i');
            editBtn.className = "fa-solid fa-pen delete-msg-btn"; 
            editBtn.style.color = "#3498db";
            editBtn.onclick = () => {
                openEditModal(msg.content, async (newText) => {
                    if (newText !== msg.content) {
                        await supabase.from('messages').update({ content: newText }).eq('id', msg.id);
                        fetchMessages();
                    }
                });
            };
            actions.appendChild(editBtn);
        }

        // DELETE MESSAGE
        if (isMine || isAdmin) {
            const delBtn = document.createElement('i');
            delBtn.className = "fa-solid fa-trash delete-msg-btn";
            delBtn.onclick = () => {
                openConfirmModal("Delete?", "Are you sure you want to delete this message?", async () => {
                    await supabase.from('messages').delete().eq('id', msg.id);
                    fetchMessages();
                });
            };
            actions.appendChild(delBtn);
        }

        if (isAdmin && !msg.target_user_id) { // Only pin global messages
            // PIN MESSAGE
            const pinBtn = document.createElement('i');
            pinBtn.className = "fa-solid fa-thumbtack pin-msg-btn";
            pinBtn.style.color = msg.is_pinned ? "#f1c40f" : "rgba(255,255,255,0.5)";
            pinBtn.onclick = async () => {
                await supabase.from('messages').update({is_pinned: !msg.is_pinned}).eq('id', msg.id);
                fetchMessages();
            };
            actions.appendChild(pinBtn);

            // MUTE USER
            if (msg.user_id !== currentUser.id) {
                const muteUserBtn = document.createElement('i');
                muteUserBtn.className = "fa-solid fa-ban mute-user-btn";
                muteUserBtn.title = "Mute this user";
                muteUserBtn.onclick = () => {
                    openConfirmModal(`Mute ${msg.username}?`, "They will be blocked from sending messages.", async () => {
                        await supabase.from('profiles').update({ is_muted: true }).eq('id', msg.user_id);
                        showToast(`${msg.username} is now muted.`);
                        loadManageUsers(); 
                    });
                };
                actions.appendChild(muteUserBtn);
            }
        }

        div.appendChild(actions);

        if(msg.is_pinned) {
            div.classList.add('pinned');
            chatPinnedArea.appendChild(div);
            chatPinnedArea.classList.remove('hidden');
        } else {
            chatMessages.appendChild(div);
        }
    }

    async function sendMessage() {
        const text = chatInput.value.trim();
        if(!text) return;
        
        if (!isAdmin) {
            const { data: globalSettings } = await supabase.from('global_settings').select('value').eq('key', 'chat_muted').single();
            if (globalSettings && globalSettings.value === true) {
                isChatMuted = true;
                updateChatUI(); 
                showToast(translations[currentLang].chat_muted_global, true);
                return;
            }
        }

        const { data: myProfile } = await supabase.from('profiles').select('is_muted').eq('id', currentUser.id).single();
        if (myProfile && myProfile.is_muted) {
            currentUser.is_muted = true;
            updateChatUI(); 
            showToast(translations[currentLang].you_muted, true);
            return;
        }

        // Get Recipient from Dropdown
        const recipient = chatRecipientSelect.value;
        const targetId = recipient === 'global' ? null : recipient;

        chatInput.value = '';
        const { error } = await supabase.from('messages').insert([{ 
            content: text, 
            user_id: currentUser.id, 
            username: currentUser.username,
            target_user_id: targetId 
        }]);
        
        if(error) {
            if(error.message.includes("policy") || error.message.includes("Stop Muted Messages")) {
                showToast(translations[currentLang].message_blocked, true);
                isChatMuted = true; 
                updateChatUI(); 
            } else {
                showToast("Send failed: " + error.message, true);
            }
        } else {
            fetchMessages();
        }
    }

    sendChatBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => { if(e.key === 'Enter') sendMessage(); });

    // --- TASKS ---
    const taskList = document.getElementById('task-list');
    const newTaskInput = document.getElementById('new-task-input');
    const taskInputArea = document.getElementById('new-task-area');
    const confirmAddBtn = document.getElementById('confirm-add-task');

    document.getElementById('add-task-toggle').addEventListener('click', () => {
        taskInputArea.classList.toggle('hidden');
        if(!taskInputArea.classList.contains('hidden')) newTaskInput.focus();
    });

    async function addTask(text) {
        const txt = text.trim();
        if(txt) {
            newTaskInput.value = '';
            taskInputArea.classList.add('hidden');
            const { data } = await supabase.from('tasks').insert([{ text: txt, done: false, user_id: currentUser.id }]).select();
            if(data) loadTasks();
        }
    }

    newTaskInput.addEventListener('keypress', async (e) => { if(e.key === 'Enter') addTask(newTaskInput.value); });
    confirmAddBtn.addEventListener('click', async () => { addTask(newTaskInput.value); });

    async function loadTasks() {
        if(!currentUser) return;
        const { data: tasks } = await supabase.from('tasks').select('*').eq('user_id', currentUser.id).order('id', {ascending:true});
        renderTasks(tasks || []);
    }

    function updateProgressBar(tasks) {
        if (tasks.length === 0) {
             document.querySelector('.progress-bar-fill').style.width = `0%`;
             document.getElementById('progress-text').innerText = `0% Completed`;
             return;
        }
        let doneCount = 0;
        tasks.forEach(t => { if(t.done) doneCount++; });
        const pct = Math.round((doneCount / tasks.length) * 100);
        document.querySelector('.progress-bar-fill').style.width = `${pct}%`;
        document.getElementById('progress-text').innerText = `${pct}% Completed`;
    }

    function renderTasks(tasks) {
        taskList.innerHTML = '';
        if(tasks.length === 0) taskList.innerHTML = '<li style="opacity:0.5; text-align:center;">No tasks</li>';
        
        tasks.forEach(task => {
            const li = document.createElement('li');
            li.innerHTML = `<div class="task-left"><input type="checkbox" ${task.done ? 'checked' : ''}><label class="${task.done ? 'checked-label' : ''}">${task.text}</label></div><button class="delete-task-btn"><i class="fa-solid fa-trash"></i></button>`;
            
            li.querySelector('input').addEventListener('change', async (e) => { 
                const label = li.querySelector('label');
                if(e.target.checked) label.classList.add('checked-label');
                else label.classList.remove('checked-label');
                
                task.done = e.target.checked;
                updateProgressBar(tasks);

                await supabase.from('tasks').update({done: e.target.checked}).eq('id', task.id); 
            });

            li.querySelector('.delete-task-btn').addEventListener('click', async () => { 
                openConfirmModal("Delete Task?", "", async () => {
                    li.classList.add('slide-out'); 
                    setTimeout(async () => { 
                        await supabase.from('tasks').delete().eq('id', task.id); 
                        loadTasks(); 
                    }, 300); 
                });
            });
            taskList.appendChild(li);
        });
        updateProgressBar(tasks);
    }

    // --- ADMIN WIDGETS ---
    
    // 1. REQUESTS (SMART REFRESH)
    async function loadAdminRequests() {
        const { data } = await supabase.from('profiles').select('*').eq('is_approved', false);
        
        // Smart Refresh Check
        const currentSig = JSON.stringify(data);
        if(currentSig === lastReqSig) return;
        lastReqSig = currentSig;

        const list = document.getElementById('admin-request-list');
        list.innerHTML = '';
        if(!data || data.length === 0) list.innerHTML = '<li style="opacity:0.5; text-align:center;">No requests</li>';
        
        data.forEach(req => {
            const li = document.createElement('li'); li.className = 'request-item';
            li.innerHTML = `<span>${req.username}</span><div class="req-actions"><button class="accept-btn">Accept</button><button class="decline-btn">Decline</button></div>`;
            
            li.querySelector('.accept-btn').addEventListener('click', async () => { await supabase.from('profiles').update({ is_approved: true }).eq('id', req.id); loadAdminRequests(); });
            li.querySelector('.decline-btn').addEventListener('click', async () => { await supabase.from('profiles').delete().eq('id', req.id); loadAdminRequests(); });
            list.appendChild(li);
        });
    }

    // 2. MANAGE USERS (SMART REFRESH + SETTINGS ICON)
    async function loadManageUsers() {
        const { data } = await supabase.from('profiles').select('*').order('username');
        
        // Smart Refresh Check
        const currentSig = JSON.stringify(data);
        if(currentSig === lastUserSig) return;
        lastUserSig = currentSig;

        const list = document.getElementById('muted-users-list');
        if(!list) return;
        list.innerHTML = '';
        
        data.forEach(user => {
            if (user.id === currentUser.id) return; // Don't show myself

            const li = document.createElement('li'); li.className = 'request-item';
            
            // Status Checks
            const isMuted = user.is_muted;
            const isPaused = user.is_paused || false;

            // Button Configs
            const muteText = isMuted ? 'Unmute' : 'Mute';
            const muteClass = isMuted ? 'btn-unmute' : 'btn-mute';
            
            const pauseText = isPaused ? 'Unpause' : 'Pause';
            const pauseClass = isPaused ? 'btn-unpause' : 'btn-pause';

            // Name Style
            let nameStyle = 'color:white';
            if(isMuted) nameStyle = 'color:#e74c3c; text-decoration:line-through';
            if(isPaused) nameStyle = 'color:#f1c40f; font-style:italic;';

            // HTML Structure (Added Settings Gear Icon)
            li.innerHTML = `
                <span style="${nameStyle}">${user.username}</span>
                <div class="user-actions-group">
                    <button class="user-action-btn ${muteClass}" data-action="mute">${muteText}</button>
                    <button class="user-action-btn ${pauseClass}" data-action="pause">${pauseText}</button>
                    <button class="user-action-btn btn-settings" data-action="edit" title="Edit User"><i class="fa-solid fa-gear"></i></button>
                    <button class="user-action-btn btn-delete" data-action="delete" title="Delete User"><i class="fa-solid fa-trash"></i></button>
                </div>
            `;
            
            // Event Listeners
            const muteBtn = li.querySelector('[data-action="mute"]');
            const pauseBtn = li.querySelector('[data-action="pause"]');
            const editBtn = li.querySelector('[data-action="edit"]');
            const delBtn = li.querySelector('[data-action="delete"]');

            muteBtn.addEventListener('click', async () => {
                await supabase.from('profiles').update({ is_muted: !isMuted }).eq('id', user.id);
                loadManageUsers(); // Immediate refresh
            });

            pauseBtn.addEventListener('click', async () => {
                await supabase.from('profiles').update({ is_paused: !isPaused }).eq('id', user.id);
                loadManageUsers(); // Immediate refresh
                showToast(`${user.username} has been ${!isPaused ? 'paused' : 'unpaused'}.`);
            });

            editBtn.addEventListener('click', () => {
                openAdminEditModal(user);
            });

            delBtn.addEventListener('click', () => {
                openConfirmModal(`Delete ${user.username}?`, "This action cannot be undone. The user will be removed from the database.", async () => {
                    await supabase.from('profiles').delete().eq('id', user.id);
                    loadManageUsers(); // Immediate refresh
                    showToast(`${user.username} has been deleted.`);
                });
            });

            list.appendChild(li);
        });
    }

    // 3. ROLES (SMART REFRESH)
    async function loadHeadAdminUsers() {
        const { data: users } = await supabase.from('profiles').select('*').eq('is_approved', true).order('username');
        
        // Smart Refresh Check
        const currentSig = JSON.stringify(users);
        if(currentSig === lastRoleSig) return;
        lastRoleSig = currentSig;

        const list = document.getElementById('head-admin-list');
        list.innerHTML = '';
        users.forEach(u => {
            const li = document.createElement('li'); li.className = 'request-item';
            const isMe = u.id === currentUser.id;
            li.innerHTML = `<span>${u.username} ${isMe?'(You)':''}</span><label class="role-toggle-label" ${isMe?'style="opacity:0.5"':''}>Admin <input type="checkbox" class="admin-toggle" ${u.is_admin?'checked':''} ${isMe?'disabled':''}></label>`;
            if(!isMe) {
                li.querySelector('input').addEventListener('change', async (e) => { await supabase.from('profiles').update({ is_admin: e.target.checked }).eq('id', u.id); });
            }
            list.appendChild(li);
        });
    }

    // --- UTILS ---
    setInterval(() => {
        const now = new Date();
        document.getElementById('digital-clock').innerText = now.toLocaleTimeString('en-US', {hour12:false});
        document.getElementById('date-display').innerText = now.toLocaleDateString('en-US', {weekday:'long', day:'numeric', month:'short'});
    }, 1000);

    supabase.auth.onAuthStateChange((event, session) => { if (session && !currentUser) checkApproval(session.user.id); });

    // Weather, Notes, Search
    const weatherContent = document.getElementById('weather-content-area');
    const viewMode = document.getElementById('weather-view-mode');
    const editMode = document.getElementById('weather-edit-mode');
    const locationName = document.getElementById('location-name');
    const cityInput = document.getElementById('city-input');
    const editBtn = document.getElementById('edit-weather-btn');
    let weatherLoc = JSON.parse(localStorage.getItem('weatherLoc')) || {lat: 52.21, lon: 5.97, name: 'Apeldoorn'};

    weatherContent.addEventListener('click', () => { window.open(`https://www.google.com/search?q=weather+${encodeURIComponent(locationName.innerText)}`, '_blank'); });
    editBtn.addEventListener('click', () => { viewMode.classList.toggle('hidden'); editMode.classList.toggle('hidden'); if(!editMode.classList.contains('hidden')) cityInput.focus(); });
    cityInput.addEventListener('keypress', async (e) => { if(e.key === 'Enter') { updateWeatherByName(cityInput.value); }});
    
    async function updateWeatherByName(city) {
        try {
            const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
            const data = await res.json();
            if(data.results) {
                updateWeather(data.results[0].latitude, data.results[0].longitude, data.results[0].name);
                viewMode.classList.remove('hidden'); editMode.classList.add('hidden');
            }
        } catch(err) {}
    }

    document.getElementById('geo-btn').addEventListener('click', () => {
        if(navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(pos => { updateWeather(pos.coords.latitude, pos.coords.longitude, "My Location"); viewMode.classList.remove('hidden'); editMode.classList.add('hidden'); });
        }
    });

    async function updateWeather(lat, lon, name) {
        localStorage.setItem('weatherLoc', JSON.stringify({lat,lon,name}));
        locationName.innerText = name;
        const grid = document.getElementById('weather-grid');
        grid.innerHTML = 'Loading...';
        try {
            const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`);
            const data = await res.json();
            grid.innerHTML = '';
            grid.innerHTML += row('Now', data.current_weather.weathercode, Math.round(data.current_weather.temperature) + '°C', '#f1c40f');
            const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
            for(let i=1; i<=3; i++) {
                const d = new Date(data.daily.time[i]);
                grid.innerHTML += row(days[d.getDay()], data.daily.weathercode[i], `${Math.round(data.daily.temperature_2m_max[i])}° / ${Math.round(data.daily.temperature_2m_min[i])}°`, '#fff');
            }
        } catch (e) {
            grid.innerHTML = 'Weather unavailable';
        }
    }
    function row(d, c, t, col) { return `<div class="weather-day"><span>${d}</span><i class="fa-solid ${c<3?'fa-sun':c<60?'fa-cloud':'fa-cloud-rain'}" style="color:${col}"></i><span>${t}</span></div>`; }
    updateWeather(weatherLoc.lat, weatherLoc.lon, weatherLoc.name);

    const noteArea = document.getElementById('quick-notes');
    async function loadNote() {
        const saved = localStorage.getItem(`note_${currentUser.id}`);
        if(saved) noteArea.value = saved;
    }
    noteArea.addEventListener('input', () => { if(currentUser) localStorage.setItem(`note_${currentUser.id}`, noteArea.value); });

    const searchInp = document.getElementById('search-input');
    searchInp.addEventListener('keypress', (e) => { if(e.key === 'Enter') window.location.href = `https://www.google.com/search?q=${encodeURIComponent(searchInp.value)}`; });
    document.querySelector('.search-btn').addEventListener('click', () => { if(searchInp.value) window.location.href = `https://www.google.com/search?q=${encodeURIComponent(searchInp.value)}`; });

    // --- CALENDAR LOGIC (NEW WITH ANIMATION) ---
    let currentDate = new Date();
    let selectedDate = null;
    let eventsCache = [];

    const calendarModal = document.getElementById('calendar-modal');
    const monthYearDisplay = document.getElementById('calendar-month-year');
    const daysContainer = document.getElementById('calendar-days-container');
    const eventSection = document.getElementById('event-section');
    const eventList = document.getElementById('calendar-event-list');
    const selectedDateTitle = document.getElementById('selected-date-title');
    const addEventBtn = document.getElementById('add-event-btn');
    const newEventInput = document.getElementById('new-event-input');

    // Click listener with Apple-style Animation
    document.getElementById('card-clock').addEventListener('click', () => {
        // 1. Get clock position
        const clockCard = document.getElementById('card-clock');
        const clockRect = clockCard.getBoundingClientRect();
        const clockCenterX = clockRect.left + clockRect.width / 2;
        const clockCenterY = clockRect.top + clockRect.height / 2;

        // 2. Show modal (hidden by opacity/scale initially)
        calendarModal.classList.remove('hidden');
        
        // 3. Get modal content position
        const modalContent = calendarModal.querySelector('.login-card');
        const modalRect = modalContent.getBoundingClientRect();
        
        // 4. Calculate origin point relative to the modal content
        const originX = clockCenterX - modalRect.left;
        const originY = clockCenterY - modalRect.top;
        
        modalContent.style.transformOrigin = `${originX}px ${originY}px`;

        // 5. Reset and trigger animation
        modalContent.classList.remove('apple-zoom-in');
        void modalContent.offsetWidth; // Force reflow
        modalContent.classList.add('apple-zoom-in');

        loadEvents();
    });

    document.getElementById('close-calendar-btn').addEventListener('click', () => {
        calendarModal.classList.add('hidden');
    });

    document.getElementById('prev-month-btn').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    document.getElementById('next-month-btn').addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    addEventBtn.addEventListener('click', async () => {
        const title = newEventInput.value.trim();
        if (!title || !selectedDate) return;

        const dateStr = selectedDate.toISOString().split('T')[0];
        
        const { error } = await supabase.from('calendar_events').insert([
            { user_id: currentUser.id, event_date: dateStr, event_title: title }
        ]);

        if (error) {
            showToast("Failed to add event", true);
        } else {
            newEventInput.value = "";
            loadEvents(); // Refresh
        }
    });

    async function loadEvents() {
        if (!currentUser) return;
        const { data } = await supabase.from('calendar_events').select('*').eq('user_id', currentUser.id);
        eventsCache = data || [];
        renderCalendar();
        if(selectedDate) renderEventList(selectedDate);
    }

    function initCalendar() {
        renderCalendar();
    }

    function renderCalendar() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        monthYearDisplay.innerText = new Date(year, month).toLocaleString('default', { month: 'long', year: 'numeric' });
        
        daysContainer.innerHTML = '';
        
        // Add Day Names Header
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayNames.forEach(d => {
            const div = document.createElement('div');
            div.className = 'day-name';
            div.innerText = d;
            daysContainer.appendChild(div);
        });

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Empty padding for start of month
        for (let i = 0; i < firstDay; i++) {
            const div = document.createElement('div');
            div.className = 'calendar-day empty';
            daysContainer.appendChild(div);
        }

        // Days
        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(year, month, i);
            const dateStr = date.toISOString().split('T')[0];
            
            const div = document.createElement('div');
            div.className = 'calendar-day';
            div.innerText = i;

            // Highlight Today
            const today = new Date();
            if (date.toDateString() === today.toDateString()) {
                div.classList.add('today');
            }

            // Check if selected
            if (selectedDate && date.toDateString() === selectedDate.toDateString()) {
                div.classList.add('selected');
            }

            // Check for events
            const hasEvent = eventsCache.some(e => e.event_date === dateStr);
            if (hasEvent) {
                div.classList.add('has-event');
            }

            div.addEventListener('click', () => {
                selectedDate = date;
                eventSection.classList.remove('hidden');
                renderCalendar(); // Re-render to update selected class
                renderEventList(date);
            });

            daysContainer.appendChild(div);
        }
    }

    function renderEventList(date) {
        const dateStr = date.toISOString().split('T')[0];
        selectedDateTitle.innerText = date.toDateString();
        
        const dayEvents = eventsCache.filter(e => e.event_date === dateStr);
        eventList.innerHTML = '';

        if (dayEvents.length === 0) {
            eventList.innerHTML = '<li style="text-align:center; opacity:0.5; padding:10px;">No plans yet</li>';
        } else {
            dayEvents.forEach(evt => {
                const li = document.createElement('li');
                li.className = 'event-item';
                li.innerHTML = `<span>${evt.event_title}</span> <button class="delete-event-btn"><i class="fa-solid fa-trash"></i></button>`;
                
                li.querySelector('.delete-event-btn').addEventListener('click', async () => {
                    await supabase.from('calendar_events').delete().eq('id', evt.id);
                    loadEvents();
                });
                
                eventList.appendChild(li);
            });
        }
    }
});