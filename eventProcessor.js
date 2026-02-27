class EventProcessor {
  constructor() {
    this.items = new Map(); // id -> { timestamp, deleted }
  }

  processEvent(event) {
    const { id, timestamp, type } = event;

    const existing = this.items.get(id);

    // If item exists and event is older → ignore
    if (existing && timestamp <= existing.timestamp) {
      return;
    }

    // If item was deleted and new event is not newer → ignore
    if (existing?.deleted && type !== "deleted") {
      if (timestamp <= existing.timestamp) {
        return;
      }
    }

    if (type === "deleted") {
      this.items.set(id, { timestamp, deleted: true });
      return;
    }

    // created or updated
    this.items.set(id, { timestamp, deleted: false });
  }

  getActiveItems() {
    return [...this.items.entries()]
      .filter(([_, value]) => !value.deleted)
      .map(([id]) => id);
  }
}

const processor = new EventProcessor();

processor.processEvent({ id: "1", timestamp: 10, type: "created" });
processor.processEvent({ id: "1", timestamp: 15, type: "deleted" });
processor.processEvent({ id: "1", timestamp: 12, type: "updated" }); // ignored
processor.processEvent({ id: "2", timestamp: 20, type: "created" });

console.log(processor.getActiveItems());
