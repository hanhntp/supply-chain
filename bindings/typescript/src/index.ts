import { Buffer } from "buffer";
import { Address } from '@stellar/stellar-sdk';
import {
  AssembledTransaction,
  Client as ContractClient,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  Result,
  Spec as ContractSpec,
} from '@stellar/stellar-sdk/contract';
import type {
  u32,
  i32,
  u64,
  i64,
  u128,
  i128,
  u256,
  i256,
  Option,
  Typepoint,
  Duration,
} from '@stellar/stellar-sdk/contract';
export * from '@stellar/stellar-sdk'
export * as contract from '@stellar/stellar-sdk/contract'
export * as rpc from '@stellar/stellar-sdk/rpc'

if (typeof window !== 'undefined') {
  //@ts-ignore Buffer exists
  window.Buffer = window.Buffer || Buffer;
}


export const networks = {
  testnet: {
    networkPassphrase: "Test SDF Network ; September 2015",
    contractId: "CCVO3UM7LZPFSCRBXPQPTALJN52F5E3NHE2AAHXUR4TEBTJIHW2H5X3S",
  }
} as const

export type EntityType = {tag: "Supplier", values: void} | {tag: "Manufacturer", values: void} | {tag: "Distributor", values: void} | {tag: "Retailer", values: void} | {tag: "Consumer", values: void};


export interface Entity {
  address: string;
  entity_type: EntityType;
  name: string;
  registered_at: u64;
  verified: boolean;
}

export type ProductStatus = {tag: "Created", values: void} | {tag: "InTransit", values: void} | {tag: "QualityChecked", values: void} | {tag: "Delivered", values: void} | {tag: "Rejected", values: void} | {tag: "Recalled", values: void};

export type ShipmentStatus = {tag: "Scheduled", values: void} | {tag: "PickedUp", values: void} | {tag: "InTransit", values: void} | {tag: "Delayed", values: void} | {tag: "Delivered", values: void} | {tag: "Cancelled", values: void};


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

export type DataKey = {tag: "Entity", values: readonly [string]} | {tag: "Product", values: readonly [string]} | {tag: "Shipment", values: readonly [string]} | {tag: "QualityCheck", values: readonly [string]} | {tag: "Escalation", values: readonly [string]} | {tag: "ProductHistory", values: readonly [string]} | {tag: "Admin", values: void};

export interface Client {
  /**
   * Construct and simulate a initialize transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Initialize the contract with an admin
   */
  initialize: ({admin}: {admin: string}, options?: {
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
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a register_entity transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Register a new entity in the supply chain
   */
  register_entity: ({address, name, entity_type}: {address: string, name: string, entity_type: EntityType}, options?: {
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
  }) => Promise<AssembledTransaction<Entity>>

  /**
   * Construct and simulate a verify_entity transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Verify an entity (admin only)
   */
  verify_entity: ({admin, entity_address}: {admin: string, entity_address: string}, options?: {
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
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a create_product transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Create a new product
   */
  create_product: ({creator, product_id, name, batch_number, description}: {creator: string, product_id: string, name: string, batch_number: string, description: string}, options?: {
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
  }) => Promise<AssembledTransaction<Product>>

  /**
   * Construct and simulate a create_shipment transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Create a shipment
   */
  create_shipment: ({sender, shipment_id, product_id, to, scheduled_time}: {sender: string, shipment_id: string, product_id: string, to: string, scheduled_time: u64}, options?: {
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
  }) => Promise<AssembledTransaction<Shipment>>

  /**
   * Construct and simulate a update_shipment transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Update shipment status
   */
  update_shipment: ({updater, shipment_id, status, temperature, location}: {updater: string, shipment_id: string, status: ShipmentStatus, temperature: i32, location: string}, options?: {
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
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a quality_check transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Perform quality check
   */
  quality_check: ({inspector, check_id, product_id, passed, temperature, humidity, notes}: {inspector: string, check_id: string, product_id: string, passed: boolean, temperature: i32, humidity: i32, notes: string}, options?: {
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
  }) => Promise<AssembledTransaction<QualityCheck>>

  /**
   * Construct and simulate a create_escalation transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Create escalation
   */
  create_escalation: ({creator, escalation_id, shipment_id, reason}: {creator: string, escalation_id: string, shipment_id: string, reason: string}, options?: {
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
  }) => Promise<AssembledTransaction<Escalation>>

  /**
   * Construct and simulate a resolve_escalation transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Resolve escalation
   */
  resolve_escalation: ({resolver, escalation_id, resolution_notes}: {resolver: string, escalation_id: string, resolution_notes: string}, options?: {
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
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a recall_product transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Recall product
   */
  recall_product: ({admin, product_id, reason}: {admin: string, product_id: string, reason: string}, options?: {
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
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a get_entity transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get entity information
   */
  get_entity: ({address}: {address: string}, options?: {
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
  }) => Promise<AssembledTransaction<Entity>>

  /**
   * Construct and simulate a get_product transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get product information
   */
  get_product: ({product_id}: {product_id: string}, options?: {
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
  }) => Promise<AssembledTransaction<Product>>

  /**
   * Construct and simulate a get_shipment transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get shipment information
   */
  get_shipment: ({shipment_id}: {shipment_id: string}, options?: {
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
  }) => Promise<AssembledTransaction<Shipment>>

  /**
   * Construct and simulate a get_quality_check transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get quality check
   */
  get_quality_check: ({check_id}: {check_id: string}, options?: {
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
  }) => Promise<AssembledTransaction<QualityCheck>>

  /**
   * Construct and simulate a get_escalation transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get escalation
   */
  get_escalation: ({escalation_id}: {escalation_id: string}, options?: {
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
  }) => Promise<AssembledTransaction<Escalation>>

  /**
   * Construct and simulate a get_product_history transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Get product history
   */
  get_product_history: ({product_id}: {product_id: string}, options?: {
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
  }) => Promise<AssembledTransaction<Array<string>>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(null, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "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",
        "AAAAAAAAABVQZXJmb3JtIHF1YWxpdHkgY2hlY2sAAAAAAAANcXVhbGl0eV9jaGVjawAAAAAAAAcAAAAAAAAACWluc3BlY3RvcgAAAAAAABMAAAAAAAAACGNoZWNrX2lkAAAAEAAAAAAAAAAKcHJvZHVjdF9pZAAAAAAAEAAAAAAAAAAGcGFzc2VkAAAAAAABAAAAAAAAAAt0ZW1wZXJhdHVyZQAAAAAFAAAAAAAAAAhodW1pZGl0eQAAAAUAAAAAAAAABW5vdGVzAAAAAAAAEAAAAAEAAAfQAAAADFF1YWxpdHlDaGVjaw==",
        "AAAAAAAAABFDcmVhdGUgZXNjYWxhdGlvbgAAAAAAABFjcmVhdGVfZXNjYWxhdGlvbgAAAAAAAAQAAAAAAAAAB2NyZWF0b3IAAAAAEwAAAAAAAAANZXNjYWxhdGlvbl9pZAAAAAAAABAAAAAAAAAAC3NoaXBtZW50X2lkAAAAABAAAAAAAAAABnJlYXNvbgAAAAAAEAAAAAEAAAfQAAAACkVzY2FsYXRpb24AAA==",
        "AAAAAAAAABJSZXNvbHZlIGVzY2FsYXRpb24AAAAAABJyZXNvbHZlX2VzY2FsYXRpb24AAAAAAAMAAAAAAAAACHJlc29sdmVyAAAAEwAAAAAAAAANZXNjYWxhdGlvbl9pZAAAAAAAABAAAAAAAAAAEHJlc29sdXRpb25fbm90ZXMAAAAQAAAAAA==",
        "AAAAAAAAAA5SZWNhbGwgcHJvZHVjdAAAAAAADnJlY2FsbF9wcm9kdWN0AAAAAAADAAAAAAAAAAVhZG1pbgAAAAAAABMAAAAAAAAACnByb2R1Y3RfaWQAAAAAABAAAAAAAAAABnJlYXNvbgAAAAAAEAAAAAA=",
        "AAAAAAAAABZHZXQgZW50aXR5IGluZm9ybWF0aW9uAAAAAAAKZ2V0X2VudGl0eQAAAAAAAQAAAAAAAAAHYWRkcmVzcwAAAAATAAAAAQAAB9AAAAAGRW50aXR5AAA=",
        "AAAAAAAAABdHZXQgcHJvZHVjdCBpbmZvcm1hdGlvbgAAAAALZ2V0X3Byb2R1Y3QAAAAAAQAAAAAAAAAKcHJvZHVjdF9pZAAAAAAAEAAAAAEAAAfQAAAAB1Byb2R1Y3QA",
        "AAAAAAAAABhHZXQgc2hpcG1lbnQgaW5mb3JtYXRpb24AAAAMZ2V0X3NoaXBtZW50AAAAAQAAAAAAAAALc2hpcG1lbnRfaWQAAAAAEAAAAAEAAAfQAAAACFNoaXBtZW50",
        "AAAAAAAAABFHZXQgcXVhbGl0eSBjaGVjawAAAAAAABFnZXRfcXVhbGl0eV9jaGVjawAAAAAAAAEAAAAAAAAACGNoZWNrX2lkAAAAEAAAAAEAAAfQAAAADFF1YWxpdHlDaGVjaw==",
        "AAAAAAAAAA5HZXQgZXNjYWxhdGlvbgAAAAAADmdldF9lc2NhbGF0aW9uAAAAAAABAAAAAAAAAA1lc2NhbGF0aW9uX2lkAAAAAAAAEAAAAAEAAAfQAAAACkVzY2FsYXRpb24AAA==",
        "AAAAAAAAABNHZXQgcHJvZHVjdCBoaXN0b3J5AAAAABNnZXRfcHJvZHVjdF9oaXN0b3J5AAAAAAEAAAAAAAAACnByb2R1Y3RfaWQAAAAAABAAAAABAAAD6gAAABA=" ]),
      options
    )
  }
  public readonly fromJSON = {
    initialize: this.txFromJSON<null>,
        register_entity: this.txFromJSON<Entity>,
        verify_entity: this.txFromJSON<null>,
        create_product: this.txFromJSON<Product>,
        create_shipment: this.txFromJSON<Shipment>,
        update_shipment: this.txFromJSON<null>,
        quality_check: this.txFromJSON<QualityCheck>,
        create_escalation: this.txFromJSON<Escalation>,
        resolve_escalation: this.txFromJSON<null>,
        recall_product: this.txFromJSON<null>,
        get_entity: this.txFromJSON<Entity>,
        get_product: this.txFromJSON<Product>,
        get_shipment: this.txFromJSON<Shipment>,
        get_quality_check: this.txFromJSON<QualityCheck>,
        get_escalation: this.txFromJSON<Escalation>,
        get_product_history: this.txFromJSON<Array<string>>
  }
}