import { ISubsystem } from '../../types/system';

/**
 * SystemKernel orchestrates the "System of Systems" architecture.
 * Each feature of the application is an independent subsystem implementing ISubsystem.
 * Subsystems can be registered, initialized, inspected, or replaced dynamically.
 */
export class SystemKernel {
  private static instance: SystemKernel;
  private subsystems: Map<string, ISubsystem> = new Map();
  private initialized: boolean = false;

  private constructor() {}

  public static getInstance(): SystemKernel {
    if (!SystemKernel.instance) {
      SystemKernel.instance = new SystemKernel();
    }
    return SystemKernel.instance;
  }

  public register(subsystem: ISubsystem): this {
    if (this.subsystems.has(subsystem.id)) {
      console.warn(`Subsystem with id '${subsystem.id}' is already registered. Overwriting.`);
    }
    this.subsystems.set(subsystem.id, subsystem);
    return this;
  }

  public get<T extends ISubsystem>(id: string): T | undefined {
    return this.subsystems.get(id) as T | undefined;
  }

  public getAll(): ISubsystem[] {
    return Array.from(this.subsystems.values());
  }

  public async bootstrap(): Promise<void> {
    if (this.initialized) return;
    console.log('[SystemKernel] Bootstrapping System of Systems...');

    for (const [id, system] of this.subsystems.entries()) {
      try {
        console.log(`[SystemKernel] Initializing subsystem: ${system.name} (${id})`);
        await system.init();
      } catch (err) {
        console.error(`[SystemKernel] Failed to initialize subsystem '${id}':`, err);
      }
    }

    this.initialized = true;
    console.log('[SystemKernel] All subsystems initialized successfully.');
  }

  public async shutdown(): Promise<void> {
    console.log('[SystemKernel] Shutting down subsystems...');
    for (const [id, system] of this.subsystems.entries()) {
      try {
        if (system.destroy) {
          await system.destroy();
        }
      } catch (err) {
        console.error(`[SystemKernel] Error destroying subsystem '${id}':`, err);
      }
    }
    this.subsystems.clear();
    this.initialized = false;
  }
}

export const systemKernel = SystemKernel.getInstance();
