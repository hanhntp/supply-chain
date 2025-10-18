import { Buffer } from "buffer";
import { AssembledTransaction, Client as ContractClient, ClientOptions as ContractClientOptions, MethodOptions } from '@stellar/stellar-sdk/contract';
import type { i32, u64 } from '@stellar/stellar-sdk/contract';
export * from '@stellar/stellar-sdk';
export * as contract from '@stellar/stellar-sdk/contract';
export * as rpc from '@stellar/stellar-sdk/rpc';
export declare const networks: {
    readonly testnet: {
        readonly networkPassphrase: "Test SDF Network ; September 2015";
        readonly contractId: "CCVO3UM7LZPFSCRBXPQPTALJN52F5E3NHE2AAHXUR4TEBTJIHW2H5X3S";
    };
};
export type EntityType = {
    tag: "Supplier";
    values: void;
} | {
    tag: "Manufacturer";
    values: void;
} | {
    tag: "Distributor";
    values: void;
} | {
    tag: "Retailer";
    values: void;
} | {
    tag: "Consumer";
    values: void;
};
export interface Entity {
    address: string;
    entity_type: EntityType;
    name: string;
    registered_at: u64;
    verified: boolean;
}
export type ProductStatus = {
    tag: "Created";
    values: void;
} | {
    tag: "InTransit";
    values: void;
} | {
    tag: "QualityChecked";
    values: void;
} | {
    tag: "Delivered";
    values: void;
} | {
    tag: "Rejected";
    values: void;
} | {
    tag: "Recalled";
    values: void;
};
export type ShipmentStatus = {
    tag: "Scheduled";
    values: void;
} | {
    tag: "PickedUp";
    values: void;
} | {
    tag: "InTransit";
    values: void;
} | {
    tag: "Delayed";
    values: void;
} | {
    tag: "Delivered";
    values: void;
} | {
    tag: "Cancelled";
    values: void;
};
export interface Product {
    batch_number: string;
    created_at: u64;
    current_holder: string;
    description: string;
    name: string;
    origin: string;
    product_id: string;
    status: ProductStatus;
}
export interface Shipment {
    actual_delivery_time: u64;
    actual_pickup_time: u64;
    from: string;
    location_checkpoints: Array<string>;
    product_id: string;
    scheduled_time: u64;
    shipment_id: string;
    status: ShipmentStatus;
    temperature: i32;
    to: string;
}
export interface QualityCheck {
    check_id: string;
    humidity: i32;
    inspector: string;
    notes: string;
    passed: boolean;
    product_id: string;
    temperature: i32;
    timestamp: u64;
}
export interface Escalation {
    created_at: u64;
    escalation_id: string;
    reason: string;
    resolution_notes: string;
    resolved: boolean;
    shipment_id: string;
}
export type DataKey = {
    tag: "Entity";
    values: readonly [string];
} | {
    tag: "Product";
    values: readonly [string];
} | {
    tag: "Shipment";
    values: readonly [string];
} | {
    tag: "QualityCheck";
    values: readonly [string];
} | {
    tag: "Escalation";
    values: readonly [string];
} | {
    tag: "ProductHistory";
    values: readonly [string];
} | {
    tag: "Admin";
    values: void;
};
export interface Client {
    /**
     * Construct and simulate a initialize transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Initialize the contract with an admin
     */
    initialize: ({ admin }: {
        admin: string;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<null>>;
    /**
     * Construct and simulate a register_entity transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Register a new entity in the supply chain
     */
    register_entity: ({ address, name, entity_type }: {
        address: string;
        name: string;
        entity_type: EntityType;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<Entity>>;
    /**
     * Construct and simulate a verify_entity transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Verify an entity (admin only)
     */
    verify_entity: ({ admin, entity_address }: {
        admin: string;
        entity_address: string;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<null>>;
    /**
     * Construct and simulate a create_product transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Create a new product
     */
    create_product: ({ creator, product_id, name, batch_number, description }: {
        creator: string;
        product_id: string;
        name: string;
        batch_number: string;
        description: string;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<Product>>;
    /**
     * Construct and simulate a create_shipment transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Create a shipment
     */
    create_shipment: ({ sender, shipment_id, product_id, to, scheduled_time }: {
        sender: string;
        shipment_id: string;
        product_id: string;
        to: string;
        scheduled_time: u64;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<Shipment>>;
    /**
     * Construct and simulate a update_shipment transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Update shipment status
     */
    update_shipment: ({ updater, shipment_id, status, temperature, location }: {
        updater: string;
        shipment_id: string;
        status: ShipmentStatus;
        temperature: i32;
        location: string;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<null>>;
    /**
     * Construct and simulate a quality_check transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Perform quality check
     */
    quality_check: ({ inspector, check_id, product_id, passed, temperature, humidity, notes }: {
        inspector: string;
        check_id: string;
        product_id: string;
        passed: boolean;
        temperature: i32;
        humidity: i32;
        notes: string;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<QualityCheck>>;
    /**
     * Construct and simulate a create_escalation transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Create escalation
     */
    create_escalation: ({ creator, escalation_id, shipment_id, reason }: {
        creator: string;
        escalation_id: string;
        shipment_id: string;
        reason: string;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<Escalation>>;
    /**
     * Construct and simulate a resolve_escalation transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Resolve escalation
     */
    resolve_escalation: ({ resolver, escalation_id, resolution_notes }: {
        resolver: string;
        escalation_id: string;
        resolution_notes: string;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<null>>;
    /**
     * Construct and simulate a recall_product transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Recall product
     */
    recall_product: ({ admin, product_id, reason }: {
        admin: string;
        product_id: string;
        reason: string;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<null>>;
    /**
     * Construct and simulate a get_entity transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Get entity information
     */
    get_entity: ({ address }: {
        address: string;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<Entity>>;
    /**
     * Construct and simulate a get_product transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Get product information
     */
    get_product: ({ product_id }: {
        product_id: string;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<Product>>;
    /**
     * Construct and simulate a get_shipment transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Get shipment information
     */
    get_shipment: ({ shipment_id }: {
        shipment_id: string;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<Shipment>>;
    /**
     * Construct and simulate a get_quality_check transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Get quality check
     */
    get_quality_check: ({ check_id }: {
        check_id: string;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<QualityCheck>>;
    /**
     * Construct and simulate a get_escalation transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Get escalation
     */
    get_escalation: ({ escalation_id }: {
        escalation_id: string;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<Escalation>>;
    /**
     * Construct and simulate a get_product_history transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
     * Get product history
     */
    get_product_history: ({ product_id }: {
        product_id: string;
    }, options?: {
        /**
         * The fee to pay for the transaction. Default: BASE_FEE
         */
        fee?: number;
        /**
         * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
         */
        timeoutInSeconds?: number;
        /**
         * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
         */
        simulate?: boolean;
    }) => Promise<AssembledTransaction<Array<string>>>;
}
export declare class Client extends ContractClient {
    readonly options: ContractClientOptions;
    static deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions & Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
    }): Promise<AssembledTransaction<T>>;
    constructor(options: ContractClientOptions);
    readonly fromJSON: {
        initialize: (json: string) => AssembledTransaction<null>;
        register_entity: (json: string) => AssembledTransaction<Entity>;
        verify_entity: (json: string) => AssembledTransaction<null>;
        create_product: (json: string) => AssembledTransaction<Product>;
        create_shipment: (json: string) => AssembledTransaction<Shipment>;
        update_shipment: (json: string) => AssembledTransaction<null>;
        quality_check: (json: string) => AssembledTransaction<QualityCheck>;
        create_escalation: (json: string) => AssembledTransaction<Escalation>;
        resolve_escalation: (json: string) => AssembledTransaction<null>;
        recall_product: (json: string) => AssembledTransaction<null>;
        get_entity: (json: string) => AssembledTransaction<Entity>;
        get_product: (json: string) => AssembledTransaction<Product>;
        get_shipment: (json: string) => AssembledTransaction<Shipment>;
        get_quality_check: (json: string) => AssembledTransaction<QualityCheck>;
        get_escalation: (json: string) => AssembledTransaction<Escalation>;
        get_product_history: (json: string) => AssembledTransaction<string[]>;
    };
}
