#![cfg(test)]

use super::*;
use soroban_sdk::{testutils::{Address as _, Ledger}, Address, Env, String};

fn create_test_env() -> (Env, Address, Address, Address, Address) {
    let env = Env::default();
    env.mock_all_auths();

    let admin = Address::generate(&env);
    let supplier = Address::generate(&env);
    let manufacturer = Address::generate(&env);
    let distributor = Address::generate(&env);

    (env, admin, supplier, manufacturer, distributor)
}

#[test]
fn test_initialize() {
    let (env, admin, _, _, _) = create_test_env();
    let contract_id = env.register_contract(None, SupplyChainContract);
    let client = SupplyChainContractClient::new(&env, &contract_id);

    client.initialize(&admin);

    // Try to initialize again - should panic
    // client.initialize(&admin); // Uncomment to test panic
}

#[test]
fn test_register_entity() {
    let (env, admin, supplier, _, _) = create_test_env();
    let contract_id = env.register_contract(None, SupplyChainContract);
    let client = SupplyChainContractClient::new(&env, &contract_id);

    client.initialize(&admin);

    let entity = client.register_entity(
        &supplier,
        &String::from_str(&env, "ABC Suppliers Ltd"),
        &EntityType::Supplier,
    );

    assert_eq!(entity.address, supplier);
    assert_eq!(entity.name, String::from_str(&env, "ABC Suppliers Ltd"));
    assert_eq!(entity.entity_type, EntityType::Supplier);
    assert_eq!(entity.verified, false);
}

#[test]
fn test_verify_entity() {
    let (env, admin, supplier, _, _) = create_test_env();
    let contract_id = env.register_contract(None, SupplyChainContract);
    let client = SupplyChainContractClient::new(&env, &contract_id);

    client.initialize(&admin);

    client.register_entity(
        &supplier,
        &String::from_str(&env, "ABC Suppliers Ltd"),
        &EntityType::Supplier,
    );

    client.verify_entity(&admin, &supplier);

    let entity = client.get_entity(&supplier);
    assert_eq!(entity.verified, true);
}

#[test]
fn test_create_product() {
    let (env, admin, supplier, _, _) = create_test_env();
    let contract_id = env.register_contract(None, SupplyChainContract);
    let client = SupplyChainContractClient::new(&env, &contract_id);

    client.initialize(&admin);

    client.register_entity(
        &supplier,
        &String::from_str(&env, "ABC Suppliers Ltd"),
        &EntityType::Supplier,
    );

    client.verify_entity(&admin, &supplier);

    let product = client.create_product(
        &supplier,
        &String::from_str(&env, "PROD001"),
        &String::from_str(&env, "Organic Coffee Beans"),
        &String::from_str(&env, "BATCH2024001"),
        &String::from_str(&env, "Premium arabica beans from Colombia"),
    );

    assert_eq!(product.product_id, String::from_str(&env, "PROD001"));
    assert_eq!(product.name, String::from_str(&env, "Organic Coffee Beans"));
    assert_eq!(product.origin, supplier);
    assert_eq!(product.current_holder, supplier);
    assert_eq!(product.status, ProductStatus::Created);
}

#[test]
fn test_create_shipment() {
    let (env, admin, supplier, manufacturer, _) = create_test_env();
    let contract_id = env.register_contract(None, SupplyChainContract);
    let client = SupplyChainContractClient::new(&env, &contract_id);

    client.initialize(&admin);

    // Register and verify entities
    client.register_entity(
        &supplier,
        &String::from_str(&env, "ABC Suppliers Ltd"),
        &EntityType::Supplier,
    );
    client.verify_entity(&admin, &supplier);

    client.register_entity(
        &manufacturer,
        &String::from_str(&env, "XYZ Manufacturing"),
        &EntityType::Manufacturer,
    );
    client.verify_entity(&admin, &manufacturer);

    // Create product
    client.create_product(
        &supplier,
        &String::from_str(&env, "PROD001"),
        &String::from_str(&env, "Organic Coffee Beans"),
        &String::from_str(&env, "BATCH2024001"),
        &String::from_str(&env, "Premium arabica beans"),
    );

    // Create shipment
    let scheduled_time = env.ledger().timestamp() + 86400; // 1 day from now
    let shipment = client.create_shipment(
        &supplier,
        &String::from_str(&env, "SHIP001"),
        &String::from_str(&env, "PROD001"),
        &manufacturer,
        &scheduled_time,
    );

    assert_eq!(shipment.shipment_id, String::from_str(&env, "SHIP001"));
    assert_eq!(shipment.product_id, String::from_str(&env, "PROD001"));
    assert_eq!(shipment.from, supplier);
    assert_eq!(shipment.to, manufacturer);
    assert_eq!(shipment.status, ShipmentStatus::Scheduled);
}

#[test]
fn test_update_shipment() {
    let (env, admin, supplier, manufacturer, _) = create_test_env();
    let contract_id = env.register_contract(None, SupplyChainContract);
    let client = SupplyChainContractClient::new(&env, &contract_id);

    client.initialize(&admin);

    // Register and verify entities
    client.register_entity(
        &supplier,
        &String::from_str(&env, "ABC Suppliers Ltd"),
        &EntityType::Supplier,
    );
    client.verify_entity(&admin, &supplier);

    client.register_entity(
        &manufacturer,
        &String::from_str(&env, "XYZ Manufacturing"),
        &EntityType::Manufacturer,
    );
    client.verify_entity(&admin, &manufacturer);

    // Create product
    client.create_product(
        &supplier,
        &String::from_str(&env, "PROD001"),
        &String::from_str(&env, "Organic Coffee Beans"),
        &String::from_str(&env, "BATCH2024001"),
        &String::from_str(&env, "Premium arabica beans"),
    );

    // Create shipment
    let scheduled_time = env.ledger().timestamp() + 86400;
    client.create_shipment(
        &supplier,
        &String::from_str(&env, "SHIP001"),
        &String::from_str(&env, "PROD001"),
        &manufacturer,
        &scheduled_time,
    );

    // Advance time and update to picked up
    env.ledger().set_timestamp(100);
    client.update_shipment(
        &supplier,
        &String::from_str(&env, "SHIP001"),
        &ShipmentStatus::PickedUp,
        &20, // temperature
        &String::from_str(&env, "Warehouse A"),
    );

    let shipment = client.get_shipment(&String::from_str(&env, "SHIP001"));
    assert_eq!(shipment.status, ShipmentStatus::PickedUp);
    assert!(shipment.actual_pickup_time > 0);
    assert_eq!(shipment.temperature, 20);
}

#[test]
fn test_deliver_shipment() {
    let (env, admin, supplier, manufacturer, _) = create_test_env();
    let contract_id = env.register_contract(None, SupplyChainContract);
    let client = SupplyChainContractClient::new(&env, &contract_id);

    client.initialize(&admin);

    // Register and verify entities
    client.register_entity(
        &supplier,
        &String::from_str(&env, "ABC Suppliers Ltd"),
        &EntityType::Supplier,
    );
    client.verify_entity(&admin, &supplier);

    client.register_entity(
        &manufacturer,
        &String::from_str(&env, "XYZ Manufacturing"),
        &EntityType::Manufacturer,
    );
    client.verify_entity(&admin, &manufacturer);

    // Create product
    client.create_product(
        &supplier,
        &String::from_str(&env, "PROD001"),
        &String::from_str(&env, "Organic Coffee Beans"),
        &String::from_str(&env, "BATCH2024001"),
        &String::from_str(&env, "Premium arabica beans"),
    );

    // Create and deliver shipment
    let scheduled_time = env.ledger().timestamp() + 86400;
    client.create_shipment(
        &supplier,
        &String::from_str(&env, "SHIP001"),
        &String::from_str(&env, "PROD001"),
        &manufacturer,
        &scheduled_time,
    );

    // Advance time and deliver
    env.ledger().set_timestamp(200);
    client.update_shipment(
        &manufacturer,
        &String::from_str(&env, "SHIP001"),
        &ShipmentStatus::Delivered,
        &22,
        &String::from_str(&env, "Manufacturer Facility"),
    );

    // Check product ownership transferred
    let product = client.get_product(&String::from_str(&env, "PROD001"));
    assert_eq!(product.current_holder, manufacturer);
    assert_eq!(product.status, ProductStatus::Delivered);

    let shipment = client.get_shipment(&String::from_str(&env, "SHIP001"));
    assert_eq!(shipment.status, ShipmentStatus::Delivered);
    assert!(shipment.actual_delivery_time > 0);
}

#[test]
fn test_quality_check_passed() {
    let (env, admin, supplier, _, _) = create_test_env();
    let contract_id = env.register_contract(None, SupplyChainContract);
    let client = SupplyChainContractClient::new(&env, &contract_id);

    client.initialize(&admin);

    let inspector = Address::generate(&env);
    client.register_entity(
        &inspector,
        &String::from_str(&env, "QA Inspector"),
        &EntityType::Manufacturer,
    );
    client.verify_entity(&admin, &inspector);

    client.register_entity(
        &supplier,
        &String::from_str(&env, "ABC Suppliers Ltd"),
        &EntityType::Supplier,
    );
    client.verify_entity(&admin, &supplier);

    // Create product
    client.create_product(
        &supplier,
        &String::from_str(&env, "PROD001"),
        &String::from_str(&env, "Wine Bottle"),
        &String::from_str(&env, "BATCH2024001"),
        &String::from_str(&env, "Red wine vintage 2020"),
    );

    // Perform quality check
    let quality_check = client.quality_check(
        &inspector,
        &String::from_str(&env, "QC001"),
        &String::from_str(&env, "PROD001"),
        &true,
        &18,
        &60,
        &String::from_str(&env, "All parameters within acceptable range"),
    );

    assert_eq!(quality_check.passed, true);
    assert_eq!(quality_check.temperature, 18);
    assert_eq!(quality_check.humidity, 60);

    let product = client.get_product(&String::from_str(&env, "PROD001"));
    assert_eq!(product.status, ProductStatus::QualityChecked);
}

#[test]
fn test_quality_check_failed() {
    let (env, admin, supplier, _, _) = create_test_env();
    let contract_id = env.register_contract(None, SupplyChainContract);
    let client = SupplyChainContractClient::new(&env, &contract_id);

    client.initialize(&admin);

    let inspector = Address::generate(&env);
    client.register_entity(
        &inspector,
        &String::from_str(&env, "QA Inspector"),
        &EntityType::Manufacturer,
    );
    client.verify_entity(&admin, &inspector);

    client.register_entity(
        &supplier,
        &String::from_str(&env, "ABC Suppliers Ltd"),
        &EntityType::Supplier,
    );
    client.verify_entity(&admin, &supplier);

    // Create product
    client.create_product(
        &supplier,
        &String::from_str(&env, "PROD001"),
        &String::from_str(&env, "Wine Bottle"),
        &String::from_str(&env, "BATCH2024001"),
        &String::from_str(&env, "Red wine vintage 2020"),
    );

    // Perform quality check - failed
    client.quality_check(
        &inspector,
        &String::from_str(&env, "QC001"),
        &String::from_str(&env, "PROD001"),
        &false,
        &30, // too high temperature
        &80,
        &String::from_str(&env, "Temperature exceeded acceptable range"),
    );

    let product = client.get_product(&String::from_str(&env, "PROD001"));
    assert_eq!(product.status, ProductStatus::Rejected);
}

#[test]
fn test_create_escalation() {
    let (env, admin, supplier, manufacturer, _) = create_test_env();
    let contract_id = env.register_contract(None, SupplyChainContract);
    let client = SupplyChainContractClient::new(&env, &contract_id);

    client.initialize(&admin);

    // Register and verify entities
    client.register_entity(
        &supplier,
        &String::from_str(&env, "ABC Suppliers Ltd"),
        &EntityType::Supplier,
    );
    client.verify_entity(&admin, &supplier);

    client.register_entity(
        &manufacturer,
        &String::from_str(&env, "XYZ Manufacturing"),
        &EntityType::Manufacturer,
    );
    client.verify_entity(&admin, &manufacturer);

    // Create product and shipment
    client.create_product(
        &supplier,
        &String::from_str(&env, "PROD001"),
        &String::from_str(&env, "Organic Coffee Beans"),
        &String::from_str(&env, "BATCH2024001"),
        &String::from_str(&env, "Premium arabica beans"),
    );

    let scheduled_time = env.ledger().timestamp() + 86400;
    client.create_shipment(
        &supplier,
        &String::from_str(&env, "SHIP001"),
        &String::from_str(&env, "PROD001"),
        &manufacturer,
        &scheduled_time,
    );

    // Create escalation
    let escalation = client.create_escalation(
        &supplier,
        &String::from_str(&env, "ESC001"),
        &String::from_str(&env, "SHIP001"),
        &String::from_str(&env, "Shipment damaged during loading"),
    );

    assert_eq!(escalation.escalation_id, String::from_str(&env, "ESC001"));
    assert_eq!(escalation.shipment_id, String::from_str(&env, "SHIP001"));
    assert_eq!(escalation.resolved, false);
}

#[test]
fn test_resolve_escalation() {
    let (env, admin, supplier, manufacturer, _) = create_test_env();
    let contract_id = env.register_contract(None, SupplyChainContract);
    let client = SupplyChainContractClient::new(&env, &contract_id);

    client.initialize(&admin);

    // Register and verify entities
    client.register_entity(
        &supplier,
        &String::from_str(&env, "ABC Suppliers Ltd"),
        &EntityType::Supplier,
    );
    client.verify_entity(&admin, &supplier);

    client.register_entity(
        &manufacturer,
        &String::from_str(&env, "XYZ Manufacturing"),
        &EntityType::Manufacturer,
    );
    client.verify_entity(&admin, &manufacturer);

    // Create product and shipment
    client.create_product(
        &supplier,
        &String::from_str(&env, "PROD001"),
        &String::from_str(&env, "Organic Coffee Beans"),
        &String::from_str(&env, "BATCH2024001"),
        &String::from_str(&env, "Premium arabica beans"),
    );

    let scheduled_time = env.ledger().timestamp() + 86400;
    client.create_shipment(
        &supplier,
        &String::from_str(&env, "SHIP001"),
        &String::from_str(&env, "PROD001"),
        &manufacturer,
        &scheduled_time,
    );

    // Create and resolve escalation
    client.create_escalation(
        &supplier,
        &String::from_str(&env, "ESC001"),
        &String::from_str(&env, "SHIP001"),
        &String::from_str(&env, "Shipment damaged"),
    );

    client.resolve_escalation(
        &admin,
        &String::from_str(&env, "ESC001"),
        &String::from_str(&env, "Replaced damaged goods, shipment continuing"),
    );

    let escalation = client.get_escalation(&String::from_str(&env, "ESC001"));
    assert_eq!(escalation.resolved, true);
}

#[test]
fn test_recall_product() {
    let (env, admin, supplier, _, _) = create_test_env();
    let contract_id = env.register_contract(None, SupplyChainContract);
    let client = SupplyChainContractClient::new(&env, &contract_id);

    client.initialize(&admin);

    client.register_entity(
        &supplier,
        &String::from_str(&env, "ABC Suppliers Ltd"),
        &EntityType::Supplier,
    );
    client.verify_entity(&admin, &supplier);

    // Create product
    client.create_product(
        &supplier,
        &String::from_str(&env, "PROD001"),
        &String::from_str(&env, "Wine Bottle"),
        &String::from_str(&env, "BATCH2024001"),
        &String::from_str(&env, "Red wine vintage 2020"),
    );

    // Recall product
    client.recall_product(
        &admin,
        &String::from_str(&env, "PROD001"),
        &String::from_str(&env, "Quality issue detected in batch"),
    );

    let product = client.get_product(&String::from_str(&env, "PROD001"));
    assert_eq!(product.status, ProductStatus::Recalled);

    let history = client.get_product_history(&String::from_str(&env, "PROD001"));
    assert!(history.len() > 1);
}

#[test]
fn test_product_history() {
    let (env, admin, supplier, _, _) = create_test_env();
    let contract_id = env.register_contract(None, SupplyChainContract);
    let client = SupplyChainContractClient::new(&env, &contract_id);

    client.initialize(&admin);

    let inspector = Address::generate(&env);
    client.register_entity(
        &inspector,
        &String::from_str(&env, "QA Inspector"),
        &EntityType::Manufacturer,
    );
    client.verify_entity(&admin, &inspector);

    client.register_entity(
        &supplier,
        &String::from_str(&env, "ABC Suppliers Ltd"),
        &EntityType::Supplier,
    );
    client.verify_entity(&admin, &supplier);

    // Create product
    client.create_product(
        &supplier,
        &String::from_str(&env, "PROD001"),
        &String::from_str(&env, "Wine Bottle"),
        &String::from_str(&env, "BATCH2024001"),
        &String::from_str(&env, "Red wine vintage 2020"),
    );

    // Quality check
    client.quality_check(
        &inspector,
        &String::from_str(&env, "QC001"),
        &String::from_str(&env, "PROD001"),
        &true,
        &18,
        &60,
        &String::from_str(&env, "All parameters OK"),
    );

    // Check history
    let history = client.get_product_history(&String::from_str(&env, "PROD001"));
    assert_eq!(history.len(), 2); // Created + Quality check
    assert_eq!(history.get(0).unwrap(), String::from_str(&env, "Product created"));
    assert_eq!(
        history.get(1).unwrap(),
        String::from_str(&env, "Quality check: PASSED")
    );
}

#[test]
fn test_end_to_end_supply_chain() {
    let (env, admin, supplier, manufacturer, distributor) = create_test_env();
    let contract_id = env.register_contract(None, SupplyChainContract);
    let client = SupplyChainContractClient::new(&env, &contract_id);

    // Initialize
    client.initialize(&admin);

    // Register all entities
    client.register_entity(
        &supplier,
        &String::from_str(&env, "Coffee Supplier Co"),
        &EntityType::Supplier,
    );
    client.verify_entity(&admin, &supplier);

    client.register_entity(
        &manufacturer,
        &String::from_str(&env, "Coffee Roasters Inc"),
        &EntityType::Manufacturer,
    );
    client.verify_entity(&admin, &manufacturer);

    client.register_entity(
        &distributor,
        &String::from_str(&env, "Distribution Services"),
        &EntityType::Distributor,
    );
    client.verify_entity(&admin, &distributor);

    // Supplier creates product
    client.create_product(
        &supplier,
        &String::from_str(&env, "COFFEE001"),
        &String::from_str(&env, "Organic Arabica Beans"),
        &String::from_str(&env, "BATCH2024Q4001"),
        &String::from_str(&env, "Premium quality from Colombia"),
    );

    // Ship from supplier to manufacturer
    let schedule1 = env.ledger().timestamp() + 86400;
    client.create_shipment(
        &supplier,
        &String::from_str(&env, "SHIP001"),
        &String::from_str(&env, "COFFEE001"),
        &manufacturer,
        &schedule1,
    );

    client.update_shipment(
        &supplier,
        &String::from_str(&env, "SHIP001"),
        &ShipmentStatus::PickedUp,
        &20,
        &String::from_str(&env, "Supplier Warehouse"),
    );

    client.update_shipment(
        &supplier,
        &String::from_str(&env, "SHIP001"),
        &ShipmentStatus::InTransit,
        &21,
        &String::from_str(&env, "Highway Checkpoint"),
    );

    client.update_shipment(
        &manufacturer,
        &String::from_str(&env, "SHIP001"),
        &ShipmentStatus::Delivered,
        &20,
        &String::from_str(&env, "Manufacturer Facility"),
    );

    // Verify ownership transferred
    let product = client.get_product(&String::from_str(&env, "COFFEE001"));
    assert_eq!(product.current_holder, manufacturer);

    // Ship from manufacturer to distributor
    let schedule2 = env.ledger().timestamp() + 86400;
    client.create_shipment(
        &manufacturer,
        &String::from_str(&env, "SHIP002"),
        &String::from_str(&env, "COFFEE001"),
        &distributor,
        &schedule2,
    );

    client.update_shipment(
        &manufacturer,
        &String::from_str(&env, "SHIP002"),
        &ShipmentStatus::PickedUp,
        &19,
        &String::from_str(&env, "Manufacturer Warehouse"),
    );

    client.update_shipment(
        &distributor,
        &String::from_str(&env, "SHIP002"),
        &ShipmentStatus::Delivered,
        &18,
        &String::from_str(&env, "Distribution Center"),
    );

    // Final verification
    let final_product = client.get_product(&String::from_str(&env, "COFFEE001"));
    assert_eq!(final_product.current_holder, distributor);
    assert_eq!(final_product.status, ProductStatus::Delivered);

    // Check history has multiple entries
    let history = client.get_product_history(&String::from_str(&env, "COFFEE001"));
    assert!(history.len() >= 3); // Created + 2 deliveries
}
