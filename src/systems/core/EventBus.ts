import { SystemEventMap } from '../../types/system';

type Callback<T> = (data: T) => void;

/**
 * EventBus implements the Observer / PubSub pattern.
 * Enables loose coupling across all independent subsystems in the System of Systems architecture.
 */
export class EventBus {
  private static instance: EventBus;
  private listeners: { [K in keyof SystemEventMap]?: Callback<SystemEventMap[K]>[] } = {};

  private constructor() {}

  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  public on<K extends keyof SystemEventMap>(event: K, callback: Callback<SystemEventMap[K]>): () => void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event]!.push(callback);

    // Return unbind function
    return () => this.off(event, callback);
  }

  public off<K extends keyof SystemEventMap>(event: K, callback: Callback<SystemEventMap[K]>): void {
    const list = this.listeners[event];
    if (!list) return;
    this.listeners[event] = list.filter((cb) => cb !== callback) as any;
  }

  public emit<K extends keyof SystemEventMap>(event: K, data: SystemEventMap[K]): void {
    const list = this.listeners[event];
    if (list) {
      // Clone array to avoid mutation during iteration
      [...list].forEach((callback) => {
        try {
          callback(data);
        } catch (err) {
          console.error(`Error in event listener for '${event}':`, err);
        }
      });
    }
  }

  public clear(): void {
    this.listeners = {};
  }
}

export const eventBus = EventBus.getInstance();
