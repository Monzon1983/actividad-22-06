// ==========================================
// 1. CLASE LEGADA (PROHIBIDO MODIFICAR)
// ==========================================
class Item {
    constructor(name, sellIn, quality) {
        this.name = name;
        this.sellIn = sellIn;
        this.quality = quality;
    }
}

// ==========================================
// 2. ARQUITECTURA DE ESTRATEGIAS (STRATEGY)
// ==========================================
class UpdateStrategy {
    update(item) {
        this.decrementSellIn(item);
        this.calculateQuality(item);
        this.enforceQualityBounds(item);
    }

    decrementSellIn(item) {
        item.sellIn -= 1;
    }

    calculateQuality(item) {
        // Artículo Normal: se degrada el doble de rápido si ya venció
        item.quality -= (item.sellIn < 0) ? 2 : 1;
    }

    enforceQualityBounds(item) {
        if (item.quality < 0) item.quality = 0;
        if (item.quality > 50) item.quality = 50;
    }
}

class AgedBrieStrategy extends UpdateStrategy {
    calculateQuality(item) {
        item.quality += (item.sellIn < 0) ? 2 : 1;
    }
}

class SulfurasStrategy extends UpdateStrategy {
    update(item) {
        // Artículo Legendario: Inmutable. No baja sellIn, calidad fija en 80.
        item.quality = 80;
    }
}

class BackstagePassesStrategy extends UpdateStrategy {
    calculateQuality(item) {
        if (item.sellIn < 0) {
            item.quality = 0;
        } else if (item.sellIn <= 5) {
            item.quality += 3;
        } else if (item.sellIn <= 10) {
            item.quality += 2;
        } else {
            item.quality += 1;
        }
    }
}

class ConjuredStrategy extends UpdateStrategy {
    calculateQuality(item) {
        item.quality -= (item.sellIn < 0) ? 4 : 2;
    }
}

// ==========================================
// 3. FACTORÍA DE ESTRATEGIAS (FACTORY)
// ==========================================
class StrategyFactory {
    static createFor(itemName) {
        if (itemName.startsWith('Conjured')) {
            return new ConjuredStrategy();
        }

        switch (itemName) {
            case 'Aged Brie':
                return new AgedBrieStrategy();
            case 'Sulfuras, Hand of Ragnaros':
                return new SulfurasStrategy();
            case 'Backstage passes to a TAFKAL80ETC concert':
                return new BackstagePassesStrategy();
            default:
                return new UpdateStrategy();
        }
    }
}

// ==========================================
// 4. MOTOR PRINCIPAL REFACTORIZADO
// ==========================================
class GildedRose {
    constructor(items = []) {
        this.items = items;
    }

    updateQuality() {
        for (const item of this.items) {
            const strategy = StrategyFactory.createFor(item.name);
            strategy.update(item);
        }
        return this.items;
    }
}

// ==========================================
// 5. SCRIPT DE EJECUCIÓN (PROBANDO LA LÓGICA)
// ==========================================
const inventario = [
    new Item("Normal Item", 10, 20),
    new Item("Aged Brie", 2, 0),
    new Item("Sulfuras, Hand of Ragnaros", 0, 80),
    new Item("Backstage passes to a TAFKAL80ETC concert", 15, 20),
    new Item("Conjured Mana Cake", 3, 6) // Probando el requerimiento nuevo
];

const tienda = new GildedRose(inventario);

console.log("--- ESTADO INICIAL ---");
console.log(tienda.items);

// Simulamos el paso de un día operacional
tienda.updateQuality();

console.log("\n--- ESTADO DESPUÉS DE 1 DÍA ---");
console.log(tienda.items);