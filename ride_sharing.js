// ==========================================
// 1. EL SUJETO (DRIVE / CONDUCTOR - TELEMETRÍA)
// ==========================================
class Driver {
    constructor(id, name) {
        this.id = id;
        this.name = name;
        this.coordinates = { lat: 0, lng: 0 };
        this.observers = []; // Dispositivos de pasajeros escuchando en tiempo real
    }

    // Métodos del patrón Observer
    subscribe(passengerObserver) {
        this.observers.push(passengerObserver);
    }

    unsubscribe(passengerObserver) {
        this.observers = this.observers.filter(obs => obs !== passengerObserver);
    }

    notifyObservers() {
        for (const observer of this.observers) {
            observer.updateLocation(this.name, this.coordinates);
        }
    }

    // Simulación de movimiento de hardware/GPS
    updateGPS(lat, lng) {
        this.coordinates = { lat, lng };
        // Al mutar la coordenada, se gatilla la notificación asíncrona instantánea
        this.notifyObservers();
    }
}

// ==========================================
// 2. EL OBSERVADOR (PASSENGER / PASAJERO)
// ==========================================
class Passenger {
    constructor(id, name) {
        this.id = id;
        this.name = name;
    }

    // Reacción del cliente ante la actualización del Sujeto
    updateLocation(driverName, coordinates) {
        console.log(`[PANTALLA DE ${this.name.toUpperCase()}]: El conductor ${driverName} se movió a coordenadas -> Lat: ${coordinates.lat}, Lng: ${coordinates.lng}`);
    }
}

// ==========================================
// 3. CONTROL DE CICLO DE VIDA (MÁQUINA DE ESTADOS)
// ==========================================
const RideStatus = {
    REQUESTED: 'REQUESTED',
    DRIVER_ASSIGNED: 'DRIVER_ASSIGNED',
    IN_PROGRESS: 'IN_PROGRESS',
    COMPLETED: 'COMPLETED'
};

class RideBooking {
    constructor(id, passenger) {
        this.id = id;
        this.passenger = passenger;
        this.driver = null;
        this.status = RideStatus.REQUESTED;
        console.log(`[VIAJE ${this.id}] Creado por ${this.passenger.name}. Estado: ${this.status}`);
    }

    assignDriver(driver) {
        if (this.status !== RideStatus.REQUESTED) {
            throw new Error("No se puede asignar un conductor a un viaje en curso o finalizado.");
        }
        this.driver = driver;
        this.status = RideStatus.DRIVER_ASSIGNED;
        
        // Mecanismo de suscripción automática (Observer acoplado al negocio)
        this.driver.subscribe(this.passenger);
        console.log(`[VIAJE ${this.id}] Conductor ${driver.name} asignado con éxito. Estado: ${this.status}\n`);
    }

    startRide() {
        if (this.status !== RideStatus.DRIVER_ASSIGNED) {
            throw new Error("El conductor debe estar asignado antes de iniciar el viaje.");
        }
        this.status = RideStatus.IN_PROGRESS;
        console.log(`[VIAJE ${this.id}] Pasajero a bordo. Viaje: ${this.status}\n`);
    }

    completeRide() {
        if (this.status !== RideStatus.IN_PROGRESS) {
            throw new Error("No se puede finalizar un viaje que no está en progreso.");
        }
        this.status = RideStatus.COMPLETED;
        
        // Limpieza de hilos/conexiones WebSocket virtuales
        this.driver.unsubscribe(this.passenger);
        console.log(`[VIAJE ${this.id}] Destino alcanzado. Estado: ${this.status}. Conexión de telemetría purgada de forma segura.\n`);
    }
}

// ==========================================
// 4. SIMULACIÓN OPERACIONAL EN TIEMPO REAL
// ==========================================
const pasajeroMauro = new Passenger("P-99", "Mauro");
const conductorCarlos = new Driver("D-44", "Carlos (Toyota Corolla)");

// 1. Inicialización de la solicitud
const viajeActivo = new RideBooking("TRIP-2026", pasajeroMauro);

// 2. Despacho y Emparejamiento (Matchmaking)
viajeActivo.assignDriver(conductorCarlos);

// 3. Telemetría previa al inicio (El conductor se acerca al punto de encuentro)
console.log("--- INICIO DE TRANSMISIÓN DE COORDENADAS GPS (ACERCÁNDOSE) ---");
conductorCarlos.updateGPS(-31.416, -64.183);
conductorCarlos.updateGPS(-31.418, -64.185);

// 4. Inicio de viaje
viajeActivo.startRide();

// 5. Telemetría en curso (El auto avanza hacia el destino con el pasajero arriba)
console.log("--- TRANSMISIÓN EN RUTA ---");
conductorCarlos.updateGPS(-31.425, -64.192);

// 6. Cierre de transacción comercial de forma atómica e inmutable
viajeActivo.completeRide();

// 7. Prueba de seguridad post-viaje: El conductor se sigue moviendo pero el pasajero ya no escucha
console.log("--- TELEMETRÍA POST-VIAJE (AISLAMIENTO DE DATOS) ---");
conductorCarlos.updateGPS(-31.500, -64.300); // Esto no debe mostrarse en la pantalla de Mauro