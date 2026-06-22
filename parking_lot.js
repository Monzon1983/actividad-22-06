// ==========================================
// 1. JERARQUÍA DE VEHÍCULOS (POLIMORFISMO)
// ==========================================
class Vehicle {
    constructor(licensePlate, size) {
        this.licensePlate = licensePlate;
        this.size = size; // 1: Pequeño, 2: Mediano, 3: Grande
    }
}

class Motorcycle extends Vehicle { constructor(plate) { super(plate, 1); } }
class CompactCar extends Vehicle { constructor(plate) { super(plate, 2); } }
class Truck extends Vehicle      { constructor(plate) { super(plate, 3); } }

// ==========================================
// 2. ABSTRACCIÓN DEL ESPACIO FÍSICO
// ==========================================
class ParkingSpot {
    constructor(id, size) {
        this.id = id;
        this.size = size;
        this.isAvailable = true;
    }

    canFitVehicle(vehicle) {
        // Un vehículo entra en un lugar de su tamaño o mayor
        return this.isAvailable && this.size >= vehicle.size;
    }

    occupy() { this.isAvailable = false; }
    release() { this.isAvailable = true; }
}

// ==========================================
// 3. FACHADA OPERACIONAL (PARKING LOT FACADE)
// ==========================================
class ParkingLot {
    constructor() {
        // Indexación optimizada para búsquedas O(1) segregadas por tamaño
        this.freeSpots = { 1: [], 2: [], 3: [] };
        this.activeTickets = new Map(); // Almacenamiento de vehículos estacionados
    }

    // Configuración estructural del garaje (Inyección)
    addSpot(spot) {
        this.freeSpots[spot.size].push(spot);
    }

    // Algoritmo de asignación óptima (Best Fit en O(1) amortizado)
    findBestSpot(vehicle) {
        // Busca secuencialmente desde su tamaño hacia arriba
        for (let size = vehicle.size; size <= 3; size++) {
            if (this.freeSpots[size].length > 0) {
                // Extrae el primer lugar disponible (Tiempo Constante)
                return this.freeSpots[size].pop();
            }
        }
        return null;
    }

    // OPERACIÓN DE ENTRADA (Mecanismo Atómico de Control)
    parkVehicle(vehicle) {
        console.log(`[ENTRADA] Solicitud para vehículo ${vehicle.licensePlate} (Tamaño: ${vehicle.size})`);
        
        const spot = this.findBestSpot(vehicle);
        if (!spot) {
            console.log(`[RECHAZADO] Acceso denegado a ${vehicle.licensePlate}: No hay espacios compatibles disponibles.\n`);
            return false;
        }

        spot.occupy();
        this.activeTickets.set(vehicle.licensePlate, { spot, startTime: Date.now() });
        console.log(`[ASIGNADO] Vehículo ${vehicle.licensePlate} estacionado en el lugar ID: ${spot.id} (Tamaño de celda: ${spot.size})\n`);
        return true;
    }

    // OPERACIÓN DE SALIDA (Liberación y Facturación)
    leaveVehicle(licensePlate, hoursStayed) {
        console.log(`[SALIDA] Procesando salida para vehículo ${licensePlate}`);
        
        const ticket = this.activeTickets.get(licensePlate);
        if (!ticket) {
            console.log(`[ERROR] No se encontró registro activo para la patente ${licensePlate}.\n`);
            return;
        }

        const { spot } = ticket;
        spot.release();
        
        // Devolvemos el lugar a su lista correspondiente para su reutilización inmediata
        this.freeSpots[spot.size].push(spot);
        this.activeTickets.delete(licensePlate);

        // Motor de precio básico (Estrategia lineal por hora)
        const ratePerHour = 5;
        const totalCost = hoursStayed * ratePerHour;

        console.log(`[LIBERADO] Lugar ${spot.id} disponible nuevamente.`);
        console.log(`[FACTURACIÓN] Estadía: ${hoursStayed}hs. Total abonado: $${totalCost}\n`);
    }
}

// ==========================================
// 4. FLUJO DE PRUEBA OPERACIONAL
// ==========================================
const garaje = new ParkingLot();

// Inicializamos el garaje con capacidad física limitada
garaje.addSpot(new ParkingSpot("SP-01", 1)); // Lugar Pequeño
garaje.addSpot(new ParkingSpot("SM-01", 2)); // Lugar Mediano
garaje.addSpot(new ParkingSpot("SG-01", 3)); // Lugar Grande

// Instanciamos los actores
const moto = new Motorcycle("MOTO-123");
const auto = new CompactCar("AUTO-456");
const camion = new Truck("TRUCK-789");
const camionExtra = new Truck("TRUCK-000");

// Ejecución de transacciones concurrentes simuladas
garaje.parkVehicle(moto);   // Debería tomar el lugar pequeño (SP-01)
garaje.parkVehicle(auto);   // Debería tomar el mediano (SM-01)
garaje.parkVehicle(camion); // Debería tomar el grande (SG-01)

// Caso excepcional: Intento de ingreso sin espacio compatible
garaje.parkVehicle(camionExtra); // Debe ser rechazado porque el único lugar grande ya se ocupó

// Procesamos una salida para liberar recursos espaciales
garaje.leaveVehicle("AUTO-456", 3);