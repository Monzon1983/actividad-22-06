// ==========================================
// 1. ENTIDADES BASE (PRODUCTO)
// ==========================================
class Product {
    constructor(id, name, price, quantity) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.quantity = quantity;
    }
}

// ==========================================
// 2. INTERFAZ ABSTRACTA DE ESTADOS (STATE)
// ==========================================
class VendingState {
    selectProduct(machine, productId) { throw new Error("Acción no permitida en este estado."); }
    insertMoney(machine, amount) { throw new Error("Acción no permitida en este estado."); }
    dispense(machine) { throw new Error("Acción no permitida en este estado."); }
    cancel(machine) { throw new Error("Acción no permitida en este estado."); }
}

// ==========================================
// 3. ESTADOS CONCRETOS
// ==========================================

// ESTADO: INACTIVO (Esperando selección)
class IdleState extends VendingState {
    selectProduct(machine, productId) {
        const product = machine.inventory.get(productId);
        
        if (!product || product.quantity <= 0) {
            console.log(`[ERROR] Producto ${productId} no disponible o agotado.`);
            return;
        }

        machine.selectedProductId = productId;
        machine.setTransientState(machine.hasMoneyState);
        console.log(`[OK] Producto seleccionado: ${product.name} ($${product.price}). Ingrese dinero.`);
    }
}

// ESTADO: CON DINERO (Acumulando saldo)
class HasMoneyState extends VendingState {
    insertMoney(machine, amount) {
        machine.currentBalance += amount;
        const product = machine.inventory.get(machine.selectedProductId);
        
        console.log(`[INFO] Dinero ingresado: +$${amount}. Saldo actual: $${machine.currentBalance}/${product.price}`);

        if (machine.currentBalance >= product.price) {
            console.log(`[OK] Saldo suficiente asignado. Transicionando a despacho.`);
            machine.setTransientState(machine.dispenseState);
            // Ejecuta el despacho automáticamente de forma atómica
            machine.dispense();
        }
    }

    cancel(machine) {
        console.log(`[CANCEL] Transacción cancelada. Devolviendo dinero acumulado: $${machine.currentBalance}`);
        machine.currentBalance = 0;
        machine.selectedProductId = null;
        machine.setTransientState(machine.idleState);
    }
}

// ESTADO: DESPACHO (Operación Crítica / Bloqueada)
class DispenseState extends VendingState {
    dispense(machine) {
        const product = machine.inventory.get(machine.selectedProductId);
        
        // Reducción atómica del inventario
        product.quantity -= 1;
        
        // Cálculo matemático del cambio exacto
        const change = machine.currentBalance - product.price;
        
        console.log(`[DESPACHO] Entregando producto: ${product.name}`);
        if (change > 0) {
            console.log(`[CAMBIO] Devolviendo vuelto exacto: $${change}`);
        }

        // Limpieza de estado transaccional
        machine.currentBalance = 0;
        machine.selectedProductId = null;
        
        // Retorno seguro al estado inactivo
        machine.setTransientState(machine.idleState);
        console.log(`[SISTEMA] Máquina lista para una nueva operación.\n`);
    }
}

// ==========================================
// 4. CONTROLADOR CENTRAL (VENDING MACHINE)
// ==========================================
class VendingMachine {
    constructor() {
        // Inicialización del Inventario mediante Mapa (Estructura segura de datos)
        this.inventory = new Map();
        this.currentBalance = 0;
        this.selectedProductId = null;

        // Instanciación de Estados para evitar recreación en memoria
        this.idleState = new IdleState();
        this.hasMoneyState = new HasMoneyState();
        this.dispenseState = new DispenseState();

        // Estado inicial de arranque
        this.currentState = this.idleState;
    }

    // Carga inicial del catálogo
    addProduct(product) {
        this.inventory.set(product.id, product);
    }

    setTransientState(nextState) {
        this.currentState = nextState;
    }

    // Delegación Polimórfica de Comportamiento
    selectProduct(productId) {
        this.currentState.selectProduct(this, productId);
    }

    insertMoney(amount) {
        this.currentState.insertMoney(this, amount);
    }

    cancel() {
        this.currentState.cancel(this);
    }

    dispense() {
        this.currentState.dispense(this);
    }
}

// ==========================================
// 5. SIMULACIÓN DE FLUJO EXHAUSTIVO
// ==========================================
const maquina = new VendingMachine();

// Cargamos productos al inventario
maquina.addProduct(new Product("P1", "Café Express", 15, 2));
maquina.addProduct(new Product("P2", "Gaseosa Cola", 25, 0)); // Agotado

console.log("=== SIMULACIÓN 1: FLUJO OPERATIVO ÉXITO ===");
maquina.selectProduct("P1"); // Selecciona Café
maquina.insertMoney(10);     // Falta plata
maquina.insertMoney(10);     // Completa y sobra, gatilla despacho automático

console.log("=== SIMULACIÓN 2: INTENTO DE ACCIÓN ILEGAL ===");
// Intentamos meter plata sin haber seleccionado producto previamente
try {
    maquina.insertMoney(5);
} catch (error) {
    console.log(`[BARRERA DE SEGURIDAD ENCAPSULADA]: ${error.message}\n`);
}

console.log("=== SIMULACIÓN 3: VALIDACIÓN DE STOCK ===");
maquina.selectProduct("P2"); // Intento de comprar el agotado