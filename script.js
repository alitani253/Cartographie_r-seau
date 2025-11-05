// Données de l'application
let directions = [
    {
        id: 1,
        name: 'Direction Générale',
        description: 'Direction administrative',
        services: [
            {
                id: 1,
                name: 'Service Comptabilité',
                bureaux: [
                    {
                        id: 1,
                        name: 'Bureau Compta',
                        location: 'Bâtiment A',
                        users: [
                            {
                                id: 1,
                                name: 'Marie Martin',
                                role: 'Chef Comptable',
                                equipment: [
                                    { id: 1, type: 'pc', name: 'PC-COMPTA-001', specs: 'Dell Optiplex' },
                                    { id: 2, type: 'printer', name: 'IMP-COMPTA-001', specs: 'HP LaserJet' }
                                ]
                            }
                        ]
                    }
                ]
            }
        ]
    }
];

// États d'expansion
let expandedDirections = {};
let expandedServices = {};
let expandedBureaux = {};
let expandedUsers = {};

// Variables pour les modals
let currentDirectionId = null;
let currentServiceId = null;
let currentBureauId = null;
let currentUserId = null;

// Types d'équipements
const equipmentTypes = {
    pc: { icon: 'monitor', label: 'PC', color: '#8b5cf6' },
    printer: { icon: 'printer', label: 'Imprimante', color: '#ec4899' },
    server: { icon: 'server', label: 'Serveur', color: '#10b981' },
    router: { icon: 'router', label: 'Routeur', color: '#3b82f6' },
    wifi: { icon: 'wifi', label: 'WiFi', color: '#f59e0b' }
};

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    // Événements des boutons
    document.getElementById('btnAddDirection').addEventListener('click', () => openModal('modalDirection'));
    document.getElementById('btnExport').addEventListener('click', exportData);
    document.getElementById('fileImport').addEventListener('change', importData);

    // Initialiser l'affichage
    render();
    lucide.createIcons();
});

// Calcul des statistiques
function getTotalStats() {
    let totalServices = 0;
    let totalBureaux = 0;
    let totalUsers = 0;
    let totalEquipment = 0;

    directions.forEach(dir => {
        totalServices += dir.services.length;
        dir.services.forEach(svc => {
            totalBureaux += svc.bureaux.length;
            svc.bureaux.forEach(bur => {
                totalUsers += bur.users.length;
                bur.users.forEach(user => {
                    totalEquipment += user.equipment.length;
                });
            });
        });
    });

    return {
        directions: directions.length,
        services: totalServices,
        bureaux: totalBureaux,
        users: totalUsers,
        equipment: totalEquipment
    };
}

// Mise à jour des statistiques
function updateStats() {
    const stats = getTotalStats();
    document.getElementById('statDirections').textContent = stats.directions;
    document.getElementById('statServices').textContent = stats.services;
    document.getElementById('statBureaux').textContent = stats.bureaux;
    document.getElementById('statUsers').textContent = stats.users;
    document.getElementById('statEquipment').textContent = stats.equipment;
}

// Rendu de l'application
function render() {
    const directionsList = document.getElementById('directionsList');
    directionsList.innerHTML = '';

    directions.forEach(direction => {
        const directionCard = createDirectionCard(direction);
        directionsList.appendChild(directionCard);
    });

    updateStats();
    lucide.createIcons();
}

// Création d'une carte direction
function createDirectionCard(direction) {
    const card = document.createElement('div');
    card.className = 'direction-card';

    const isExpanded = expandedDirections[direction.id];

    card.innerHTML = `
        <div class="direction-header" onclick="toggleDirection(${direction.id})">
            <div class="direction-header-content">
                <div class="direction-left">
                    <i data-lucide="${isExpanded ? 'chevron-down' : 'chevron-right'}" class="icon-chevron"></i>
                    <i data-lucide="briefcase" style="color: #60a5fa; width: 1.75rem; height: 1.75rem;"></i>
                    <div>
                        <div class="direction-title">${direction.name}</div>
                        <div class="direction-desc">${direction.description}</div>
                    </div>
                </div>
                <div class="direction-right">
                    <span class="direction-count">${direction.services.length} services</span>
                    <button class="btn btn-green btn-small" onclick="event.stopPropagation(); openAddService(${direction.id})">
                        <i data-lucide="plus"></i>
                    </button>
                </div>
            </div>
        </div>
    `;

    if (isExpanded) {
        const servicesList = document.createElement('div');
        servicesList.className = 'services-list';
        direction.services.forEach(service => {
            servicesList.appendChild(createServiceCard(direction.id, service));
        });
        card.appendChild(servicesList);
    }

    return card;
}

// Création d'une carte service
function createServiceCard(directionId, service) {
    const card = document.createElement('div');
    card.className = 'service-card';

    const isExpanded = expandedServices[service.id];

    card.innerHTML = `
        <div class="service-header" onclick="toggleService(${service.id})">
            <div class="service-header-content">
                <div class="service-left">
                    <i data-lucide="${isExpanded ? 'chevron-down' : 'chevron-right'}" class="icon-chevron-small"></i>
                    <i data-lucide="building-2" style="color: #c084fc; width: 1.5rem; height: 1.5rem;"></i>
                    <div class="service-title">${service.name}</div>
                </div>
                <button class="btn btn-green btn-small" onclick="event.stopPropagation(); openAddBureau(${directionId}, ${service.id})">
                    <i data-lucide="plus"></i>
                </button>
            </div>
        </div>
    `;

    if (isExpanded) {
        const bureauxList = document.createElement('div');
        bureauxList.className = 'bureaux-list';
        service.bureaux.forEach(bureau => {
            bureauxList.appendChild(createBureauCard(directionId, service.id, bureau));
        });
        card.appendChild(bureauxList);
    }

    return card;
}

// Création d'une carte bureau
function createBureauCard(directionId, serviceId, bureau) {
    const card = document.createElement('div');
    card.className = 'bureau-card';

    const isExpanded = expandedBureaux[bureau.id];

    card.innerHTML = `
        <div class="bureau-header" onclick="toggleBureau(${bureau.id})">
            <div class="bureau-header-content">
                <div class="bureau-left">
                    <i data-lucide="${isExpanded ? 'chevron-down' : 'chevron-right'}" class="icon-chevron-small"></i>
                    <i data-lucide="map-pin" style="color: #f472b6; width: 1.25rem; height: 1.25rem;"></i>
                    <div>
                        <div class="bureau-name">${bureau.name}</div>
                        <div class="bureau-location">${bureau.location}</div>
                    </div>
                </div>
                <button class="btn btn-green btn-small" onclick="event.stopPropagation(); openAddUser(${directionId}, ${serviceId}, ${bureau.id})">
                    <i data-lucide="plus"></i>
                </button>
            </div>
        </div>
    `;

    if (isExpanded) {
        const usersList = document.createElement('div');
        usersList.className = 'users-list';
        bureau.users.forEach(user => {
            usersList.appendChild(createUserCard(directionId, serviceId, bureau.id, user));
        });
        card.appendChild(usersList);
    }

    return card;
}

// Création d'une carte utilisateur
function createUserCard(directionId, serviceId, bureauId, user) {
    const card = document.createElement('div');
    card.className = 'user-card';

    const isExpanded = expandedUsers[user.id];

    card.innerHTML = `
        <div class="user-header" onclick="toggleUser(${user.id})">
            <div class="user-left">
                <i data-lucide="${isExpanded ? 'chevron-down' : 'chevron-right'}" class="icon-chevron-tiny"></i>
                <i data-lucide="user" style="color: #818cf8; width: 1rem; height: 1rem;"></i>
                <div>
                    <div class="user-name">${user.name}</div>
                    <div class="user-role">${user.role}</div>
                </div>
            </div>
        </div>
    `;

    if (isExpanded) {
        const equipmentList = document.createElement('div');
        equipmentList.className = 'equipment-list';

        user.equipment.forEach(equip => {
            const equipItem = createEquipmentItem(directionId, serviceId, bureauId, user.id, equip);
            equipmentList.appendChild(equipItem);
        });

        const addBtn = document.createElement('button');
        addBtn.className = 'btn-add-equipment';
        addBtn.textContent = '+ Ajouter équipement';
        addBtn.onclick = () => openAddEquipment(directionId, serviceId, bureauId, user.id);
        equipmentList.appendChild(addBtn);

        card.appendChild(equipmentList);
    }

    return card;
}

// Création d'un élément équipement
function createEquipmentItem(directionId, serviceId, bureauId, userId, equip) {
    const item = document.createElement('div');
    item.className = 'equipment-item';

    const equipType = equipmentTypes[equip.type];
    const color = equipType ? equipType.color : '#6b7280';
    const icon = equipType ? equipType.icon : 'monitor';

    item.innerHTML = `
        <div class="equipment-left">
            <i data-lucide="${icon}" style="color: ${color}; width: 1rem; height: 1rem;"></i>
            <div>
                <div class="equipment-name">${equip.name}</div>
                <div class="equipment-specs">${equip.specs}</div>
            </div>
        </div>
        <button class="btn-delete" onclick="deleteEquipment(${directionId}, ${serviceId}, ${bureauId}, ${userId}, ${equip.id})">
            <i data-lucide="trash-2" style="width: 0.75rem; height: 0.75rem;"></i>
        </button>
    `;

    return item;
}

// Toggle fonctions
function toggleDirection(id) {
    expandedDirections[id] = !expandedDirections[id];
    render();
}

function toggleService(id) {
    expandedServices[id] = !expandedServices[id];
    render();
}

function toggleBureau(id) {
    expandedBureaux[id] = !expandedBureaux[id];
    render();
}

function toggleUser(id) {
    expandedUsers[id] = !expandedUsers[id];
    render();
}

// Fonctions d'ouverture des modals
function openAddService(directionId) {
    currentDirectionId = directionId;
    openModal('modalService');
}

function openAddBureau(directionId, serviceId) {
    currentDirectionId = directionId;
    currentServiceId = serviceId;
    openModal('modalBureau');
}

function openAddUser(directionId, serviceId, bureauId) {
    currentDirectionId = directionId;
    currentServiceId = serviceId;
    currentBureauId = bureauId;
    openModal('modalUser');
}

function openAddEquipment(directionId, serviceId, bureauId, userId) {
    currentDirectionId = directionId;
    currentServiceId = serviceId;
    currentBureauId = bureauId;
    currentUserId = userId;
    openModal('modalEquipment');
}

// Gestion des modals
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    // Réinitialiser les champs
    const modal = document.getElementById(modalId);
    const inputs = modal.querySelectorAll('input, textarea, select');
    inputs.forEach(input => input.value = '');
}

// Ajout de direction
function addDirection() {
    const name = document.getElementById('directionName').value.trim();
    const description = document.getElementById('directionDesc').value.trim();

    if (!name) {
        alert('Veuillez entrer un nom');
        return;
    }

    directions.push({
        id: Date.now(),
        name: name,
        description: description,
        services: []
    });

    closeModal('modalDirection');
    render();
}

// Ajout de service
function addService() {
    const name = document.getElementById('serviceName').value.trim();

    if (!name) {
        alert('Veuillez entrer un nom');
        return;
    }

    const direction = directions.find(d => d.id === currentDirectionId);
    if (direction) {
        direction.services.push({
            id: Date.now(),
            name: name,
            bureaux: []
        });
    }

    closeModal('modalService');
    render();
}

// Ajout de bureau
function addBureau() {
    const name = document.getElementById('bureauName').value.trim();
    const location = document.getElementById('bureauLocation').value.trim();

    if (!name) {
        alert('Veuillez entrer un nom');
        return;
    }

    const direction = directions.find(d => d.id === currentDirectionId);
    if (direction) {
        const service = direction.services.find(s => s.id === currentServiceId);
        if (service) {
            service.bureaux.push({
                id: Date.now(),
                name: name,
                location: location,
                users: []
            });
        }
    }

    closeModal('modalBureau');
    render();
}

// Ajout d'utilisateur
function addUser() {
    const name = document.getElementById('userName').value.trim();
    const role = document.getElementById('userRole').value.trim();

    if (!name) {
        alert('Veuillez entrer un nom');
        return;
    }

    const direction = directions.find(d => d.id === currentDirectionId);
    if (direction) {
        const service = direction.services.find(s => s.id === currentServiceId);
        if (service) {
            const bureau = service.bureaux.find(b => b.id === currentBureauId);
            if (bureau) {
                bureau.users.push({
                    id: Date.now(),
                    name: name,
                    role: role,
                    equipment: []
                });
            }
        }
    }

    closeModal('modalUser');
    render();
}

// Ajout d'équipement
function addEquipment() {
    const type = document.getElementById('equipmentType').value;
    const name = document.getElementById('equipmentName').value.trim();
    const specs = document.getElementById('equipmentSpecs').value.trim();

    if (!name) {
        alert('Veuillez entrer un nom');
        return;
    }

    const direction = directions.find(d => d.id === currentDirectionId);
    if (direction) {
        const service = direction.services.find(s => s.id === currentServiceId);
        if (service) {
            const bureau = service.bureaux.find(b => b.id === currentBureauId);
            if (bureau) {
                const user = bureau.users.find(u => u.id === currentUserId);
                if (user) {
                    user.equipment.push({
                        id: Date.now(),
                        type: type,
                        name: name,
                        specs: specs
                    });
                }
            }
        }
    }

    closeModal('modalEquipment');
    render();
}

// Suppression d'équipement
function deleteEquipment(directionId, serviceId, bureauId, userId, equipmentId) {
    const direction = directions.find(d => d.id === directionId);
    if (direction) {
        const service = direction.services.find(s => s.id === serviceId);
        if (service) {
            const bureau = service.bureaux.find(b => b.id === bureauId);
            if (bureau) {
                const user = bureau.users.find(u => u.id === userId);
                if (user) {
                    user.equipment = user.equipment.filter(e => e.id !== equipmentId);
                }
            }
        }
    }

    render();
}

// Export des données
function exportData() {
    const blob = new Blob([JSON.stringify(directions, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cartographie-reseau.json';
    a.click();
    URL.revokeObjectURL(url);
}

// Import des données
function importData(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                directions = JSON.parse(event.target.result);
                render();
            } catch (error) {
                alert('Erreur lors de l\'import du fichier');
            }
        };
        reader.readAsText(file);
    }
}