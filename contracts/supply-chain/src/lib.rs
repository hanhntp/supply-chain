#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String, Vec};

// Entity Types
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum EntityType {
    Supplier,
    Manufacturer,
    Distributor,
    Retailer,
    Consumer,
}

// Entity Registration
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Entity {
    pub address: Address,
    pub name: String,
    pub entity_type: EntityType,
    pub registered_at: u64,
    pub verified: bool,
}

// Product Status
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum ProductStatus {
    Created,
    InTransit,
    QualityChecked,
    Delivered,
    Rejected,
    Recalled,
}

// Shipment Status
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum ShipmentStatus {
    Scheduled,
    PickedUp,
    InTransit,
    Delayed,
    Delivered,
    Cancelled,
}

// Product Information
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Product {
    pub product_id: String,
    pub name: String,
    pub origin: Address,
    pub created_at: u64,
    pub status: ProductStatus,
    pub current_holder: Address,
    pub batch_number: String,
    pub description: String,
}

// Shipment Tracking
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Shipment {
    pub shipment_id: String,
    pub product_id: String,
    pub from: Address,
    pub to: Address,
    pub scheduled_time: u64,
    pub actual_pickup_time: u64,
    pub actual_delivery_time: u64,
    pub status: ShipmentStatus,
    pub temperature: i32,
    pub location_checkpoints: Vec<String>,
}

// Quality Check Record
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct QualityCheck {
    pub check_id: String,
    pub product_id: String,
    pub inspector: Address,
    pub timestamp: u64,
    pub passed: bool,
    pub temperature: i32,
    pub humidity: i32,
    pub notes: String,
}

// Escalation Record
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Escalation {
    pub escalation_id: String,
    pub shipment_id: String,
    pub reason: String,
    pub created_at: u64,
    pub resolved: bool,
    pub resolution_notes: String,
}

// Storage Keys
#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Entity(Address),
    Product(String),
    Shipment(String),
    QualityCheck(String),
    Escalation(String),
    ProductHistory(String),
    Admin,
}

#[contract]
pub struct SupplyChainContract;

#[contractimpl]
impl SupplyChainContract {
    /// Initialize the contract with an admin
    pub fn initialize(env: Env, admin: Address) {
        if env.storage().instance().has(&DataKey::Admin) {
            panic!("Contract already initialized");
        }
        env.storage().instance().set(&DataKey::Admin, &admin);
    }

    /// Register a new entity in the supply chain
    pub fn register_entity(
        env: Env,
        address: Address,
        name: String,
        entity_type: EntityType,
    ) -> Entity {
        address.require_auth();

        // Check if entity already registered
        if env.storage().persistent().has(&DataKey::Entity(address.clone())) {
            panic!("Entity already registered");
        }

        let entity = Entity {
            address: address.clone(),
            name,
            entity_type,
            registered_at: env.ledger().timestamp(),
            verified: false,
        };

        env.storage()
            .persistent()
            .set(&DataKey::Entity(address), &entity);

        entity
    }

    /// Verify an entity (admin only)
    pub fn verify_entity(env: Env, admin: Address, entity_address: Address) {
        admin.require_auth();

        // Check admin
        let stored_admin: Address = env
            .storage()
            .instance()
            .get(&DataKey::Admin)
            .expect("Admin not set");
        if admin != stored_admin {
            panic!("Unauthorized");
        }

        // Get and update entity
        let mut entity: Entity = env
            .storage()
            .persistent()
            .get(&DataKey::Entity(entity_address.clone()))
            .expect("Entity not found");

        entity.verified = true;

        env.storage()
            .persistent()
            .set(&DataKey::Entity(entity_address), &entity);
    }

    /// Create a new product
    pub fn create_product(
        env: Env,
        creator: Address,
        product_id: String,
        name: String,
        batch_number: String,
        description: String,
    ) -> Product {
        creator.require_auth();

        // Verify entity is registered and verified
        let entity: Entity = env
            .storage()
            .persistent()
            .get(&DataKey::Entity(creator.clone()))
            .expect("Entity not registered");

        if !entity.verified {
            panic!("Entity not verified");
        }

        // Check if product already exists
        if env.storage().persistent().has(&DataKey::Product(product_id.clone())) {
            panic!("Product already exists");
        }

        let product = Product {
            product_id: product_id.clone(),
            name,
            origin: creator.clone(),
            created_at: env.ledger().timestamp(),
            status: ProductStatus::Created,
            current_holder: creator.clone(),
            batch_number,
            description,
        };

        env.storage()
            .persistent()
            .set(&DataKey::Product(product_id.clone()), &product);

        // Initialize product history
        let mut history: Vec<String> = Vec::new(&env);
        history.push_back(String::from_str(&env, "Product created"));
        env.storage()
            .persistent()
            .set(&DataKey::ProductHistory(product_id), &history);

        product
    }

    /// Create a shipment
    pub fn create_shipment(
        env: Env,
        sender: Address,
        shipment_id: String,
        product_id: String,
        to: Address,
        scheduled_time: u64,
    ) -> Shipment {
        sender.require_auth();

        // Get product
        let product: Product = env
            .storage()
            .persistent()
            .get(&DataKey::Product(product_id.clone()))
            .expect("Product not found");

        // Verify sender is current holder
        if product.current_holder != sender {
            panic!("Only current holder can create shipment");
        }

        // Verify recipient is registered
        if !env.storage().persistent().has(&DataKey::Entity(to.clone())) {
            panic!("Recipient not registered");
        }

        let shipment = Shipment {
            shipment_id: shipment_id.clone(),
            product_id,
            from: sender,
            to,
            scheduled_time,
            actual_pickup_time: 0,
            actual_delivery_time: 0,
            status: ShipmentStatus::Scheduled,
            temperature: 0,
            location_checkpoints: Vec::new(&env),
        };

        env.storage()
            .persistent()
            .set(&DataKey::Shipment(shipment_id), &shipment);

        shipment
    }

    /// Update shipment status
    pub fn update_shipment(
        env: Env,
        updater: Address,
        shipment_id: String,
        status: ShipmentStatus,
        temperature: i32,
        location: String,
    ) {
        updater.require_auth();

        // Get shipment
        let mut shipment: Shipment = env
            .storage()
            .persistent()
            .get(&DataKey::Shipment(shipment_id.clone()))
            .expect("Shipment not found");

        // Verify updater is sender or receiver
        if updater != shipment.from && updater != shipment.to {
            panic!("Unauthorized to update shipment");
        }

        // Update shipment fields
        shipment.status = status.clone();
        shipment.temperature = temperature;
        shipment.location_checkpoints.push_back(location);

        // Update status-specific fields
        match status {
            ShipmentStatus::PickedUp => {
                shipment.actual_pickup_time = env.ledger().timestamp();
            }
            ShipmentStatus::Delivered => {
                shipment.actual_delivery_time = env.ledger().timestamp();
                
                // Transfer product ownership
                let mut product: Product = env
                    .storage()
                    .persistent()
                    .get(&DataKey::Product(shipment.product_id.clone()))
                    .expect("Product not found");
                
                product.current_holder = shipment.to.clone();
                product.status = ProductStatus::Delivered;
                
                env.storage()
                    .persistent()
                    .set(&DataKey::Product(shipment.product_id.clone()), &product);

                // Update product history
                let mut history: Vec<String> = env
                    .storage()
                    .persistent()
                    .get(&DataKey::ProductHistory(shipment.product_id.clone()))
                    .unwrap_or(Vec::new(&env));
                history.push_back(String::from_str(&env, "Product delivered"));
                env.storage()
                    .persistent()
                    .set(&DataKey::ProductHistory(shipment.product_id.clone()), &history);
            }
            ShipmentStatus::Delayed => {
                // Check if delay exceeds threshold (e.g., 24 hours)
                let current_time = env.ledger().timestamp();
                if current_time > shipment.scheduled_time + 86400 {
                    // Auto-create escalation
                    let escalation_id = String::from_str(&env, "ESC_AUTO");
                    Self::create_escalation_internal(
                        &env,
                        escalation_id,
                        shipment_id.clone(),
                        String::from_str(&env, "Shipment delayed beyond 24 hours"),
                    );
                }
            }
            _ => {}
        }

        env.storage()
            .persistent()
            .set(&DataKey::Shipment(shipment_id), &shipment);
    }

    /// Perform quality check
    pub fn quality_check(
        env: Env,
        inspector: Address,
        check_id: String,
        product_id: String,
        passed: bool,
        temperature: i32,
        humidity: i32,
        notes: String,
    ) -> QualityCheck {
        inspector.require_auth();

        // Verify inspector is registered
        let entity: Entity = env
            .storage()
            .persistent()
            .get(&DataKey::Entity(inspector.clone()))
            .expect("Inspector not registered");

        if !entity.verified {
            panic!("Inspector not verified");
        }

        // Get product
        let mut product: Product = env
            .storage()
            .persistent()
            .get(&DataKey::Product(product_id.clone()))
            .expect("Product not found");

        let quality_check = QualityCheck {
            check_id: check_id.clone(),
            product_id: product_id.clone(),
            inspector,
            timestamp: env.ledger().timestamp(),
            passed,
            temperature,
            humidity,
            notes,
        };

        // Update product status
        if passed {
            product.status = ProductStatus::QualityChecked;
        } else {
            product.status = ProductStatus::Rejected;
        }

        env.storage()
            .persistent()
            .set(&DataKey::Product(product_id.clone()), &product);

        env.storage()
            .persistent()
            .set(&DataKey::QualityCheck(check_id), &quality_check);

        // Update product history
        let mut history: Vec<String> = env
            .storage()
            .persistent()
            .get(&DataKey::ProductHistory(product_id.clone()))
            .unwrap_or(Vec::new(&env));
        
        let history_entry = if passed {
            String::from_str(&env, "Quality check: PASSED")
        } else {
            String::from_str(&env, "Quality check: FAILED")
        };
        history.push_back(history_entry);
        
        env.storage()
            .persistent()
            .set(&DataKey::ProductHistory(product_id), &history);

        quality_check
    }

    /// Create escalation (internal helper)
    fn create_escalation_internal(
        env: &Env,
        escalation_id: String,
        shipment_id: String,
        reason: String,
    ) {
        let escalation = Escalation {
            escalation_id: escalation_id.clone(),
            shipment_id,
            reason,
            created_at: env.ledger().timestamp(),
            resolved: false,
            resolution_notes: String::from_str(env, ""),
        };

        env.storage()
            .persistent()
            .set(&DataKey::Escalation(escalation_id), &escalation);
    }

    /// Create escalation
    pub fn create_escalation(
        env: Env,
        creator: Address,
        escalation_id: String,
        shipment_id: String,
        reason: String,
    ) -> Escalation {
        creator.require_auth();

        // Verify shipment exists
        let shipment: Shipment = env
            .storage()
            .persistent()
            .get(&DataKey::Shipment(shipment_id.clone()))
            .expect("Shipment not found");

        // Verify creator is involved in shipment
        if creator != shipment.from && creator != shipment.to {
            panic!("Unauthorized to create escalation");
        }

        let escalation = Escalation {
            escalation_id: escalation_id.clone(),
            shipment_id,
            reason,
            created_at: env.ledger().timestamp(),
            resolved: false,
            resolution_notes: String::from_str(&env, ""),
        };

        env.storage()
            .persistent()
            .set(&DataKey::Escalation(escalation_id), &escalation);

        escalation
    }

    /// Resolve escalation
    pub fn resolve_escalation(
        env: Env,
        resolver: Address,
        escalation_id: String,
        resolution_notes: String,
    ) {
        resolver.require_auth();

        // Check admin
        let stored_admin: Address = env
            .storage()
            .instance()
            .get(&DataKey::Admin)
            .expect("Admin not set");
        if resolver != stored_admin {
            panic!("Only admin can resolve escalations");
        }

        let mut escalation: Escalation = env
            .storage()
            .persistent()
            .get(&DataKey::Escalation(escalation_id.clone()))
            .expect("Escalation not found");

        escalation.resolved = true;
        escalation.resolution_notes = resolution_notes;

        env.storage()
            .persistent()
            .set(&DataKey::Escalation(escalation_id), &escalation);
    }

    /// Recall product
    pub fn recall_product(env: Env, admin: Address, product_id: String, reason: String) {
        admin.require_auth();

        // Check admin
        let stored_admin: Address = env
            .storage()
            .instance()
            .get(&DataKey::Admin)
            .expect("Admin not set");
        if admin != stored_admin {
            panic!("Only admin can recall products");
        }

        let mut product: Product = env
            .storage()
            .persistent()
            .get(&DataKey::Product(product_id.clone()))
            .expect("Product not found");

        product.status = ProductStatus::Recalled;

        env.storage()
            .persistent()
            .set(&DataKey::Product(product_id.clone()), &product);

        // Update product history
        let mut history: Vec<String> = env
            .storage()
            .persistent()
            .get(&DataKey::ProductHistory(product_id.clone()))
            .unwrap_or(Vec::new(&env));
        history.push_back(reason);
        env.storage()
            .persistent()
            .set(&DataKey::ProductHistory(product_id), &history);
    }

    // ===== QUERY FUNCTIONS =====

    /// Get entity information
    pub fn get_entity(env: Env, address: Address) -> Entity {
        env.storage()
            .persistent()
            .get(&DataKey::Entity(address))
            .expect("Entity not found")
    }

    /// Get product information
    pub fn get_product(env: Env, product_id: String) -> Product {
        env.storage()
            .persistent()
            .get(&DataKey::Product(product_id))
            .expect("Product not found")
    }

    /// Get shipment information
    pub fn get_shipment(env: Env, shipment_id: String) -> Shipment {
        env.storage()
            .persistent()
            .get(&DataKey::Shipment(shipment_id))
            .expect("Shipment not found")
    }

    /// Get quality check
    pub fn get_quality_check(env: Env, check_id: String) -> QualityCheck {
        env.storage()
            .persistent()
            .get(&DataKey::QualityCheck(check_id))
            .expect("Quality check not found")
    }

    /// Get escalation
    pub fn get_escalation(env: Env, escalation_id: String) -> Escalation {
        env.storage()
            .persistent()
            .get(&DataKey::Escalation(escalation_id))
            .expect("Escalation not found")
    }

    /// Get product history
    pub fn get_product_history(env: Env, product_id: String) -> Vec<String> {
        env.storage()
            .persistent()
            .get(&DataKey::ProductHistory(product_id))
            .unwrap_or(Vec::new(&env))
    }
}

mod test;
