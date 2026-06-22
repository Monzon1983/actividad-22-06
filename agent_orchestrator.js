// ==========================================
// 1. PATRÓN COMMAND (TOOL GATEKEEPING / GUARDRAILS)
// ==========================================
class SQLWriteCommand {
    constructor(query, params) {
        this.query = query;
        this.params = params;
    }

    // Ejecución determinista y segura de la herramienta
    execute() {
        // Simulación de guardarraíl estructural previo a impactar la DB
        if (this.query.toUpperCase().includes("DROP TABLE") || this.query.toUpperCase().includes("DELETE FROM")) {
            throw new Error("[BARRERA DE SEGURIDAD]: Intento de mutación destructiva bloqueado automáticamente.");
        }
        return `[DATABASE SUCCESS] Ejecutada con éxito query: "${this.query}" con parámetros [${this.params}]`;
    }
}

// ==========================================
// 2. ESTRUCTURA BASE DE AGENTES (HANDOFF / CHAIN)
// ==========================================
class Agent {
    constructor(name) {
        this.name = name;
        this.nextAgent = null; // Siguiente eslabón de la cadena (Handoff)
    }

    setNext(agent) {
        this.nextAgent = agent;
        return agent;
    }

    processRequest(context) {
        throw new Error("El método processRequest debe ser implementado.");
    }
}

// ==========================================
// 3. AGENTES CONCRETOS COGNITIVOS
// ==========================================

// AGENTE 1: TRIAGE (Filtro inicial de intenciones)
class TriageAgent extends Agent {
    processRequest(context) {
        console.log(`[${this.name}]: Analizando semántica de la solicitud: "${context.request}"`);

        if (context.intent === "consult") {
            console.log(`[${this.name}]: Intención simple detectada. Respondiendo de forma directa.`);
            context.output = "Respuesta automatizada: El hotel cuenta con vacantes para el fin de semana.";
            context.status = "COMPLETED";
        } else if (context.intent === "database_write") {
            console.log(`[${this.name}]: Solicitud compleja detectada. Transfiriendo control (HANDOFF) a DataAgent.\n`);
            if (this.nextAgent) {
                this.nextAgent.processRequest(context);
            }
        }
    }
}

// AGENTE 2: DATA SPECIALIST (Manejo de herramientas de persistencia)
class DataAgent extends Agent {
    processRequest(context) {
        console.log(`[${this.name}]: Procesando requerimiento de datos crítico.`);

        try {
            // El agente de IA decide semánticamente construir un comando
            console.log(`[${this.name}]: Instanciando comando seguro para la base de datos.`);
            const command = new SQLWriteCommand(context.payload.query, context.payload.data);
            
            // Se ejecuta la acción bajo el entorno determinista del patrón Command
            context.output = command.execute();
            context.status = "COMPLETED";
        } catch (error) {
            console.log(`[${this.name}]: Falla detectada por guardarraíl. Escalando a operador humano (Human-in-the-Loop).`);
            context.output = `FALLO OPERATIVO INTERCEPTADO: ${error.message}`;
            context.status = "ESCALATED_TO_HUMAN";
        }
    }
}

// ==========================================
// 4. ORQUESTACIÓN Y PRUEBAS DEL SISTEMA
// ==========================================

// Instanciamos el clúster cognitivo
const triage = new TriageAgent("Agente_Triage_Principal");
const dataExpert = new DataAgent("Agente_Especialista_Data");

// Configuramos la cadena de responsabilidad (Handoff)
triage.setNext(dataExpert);

console.log("=== ESCENARIO 1: SOLICITUD NORMATIVA CON HANDOFF SEGURO ===");
const contextoValido = {
    request: "Registrar nueva reserva en la base de datos para Mauro Monzon",
    intent: "database_write",
    payload: {
        query: "INSERT INTO reservas (nombre, habitacion) VALUES (?, ?)",
        data: ["Mauro Monzon", 204]
    },
    status: "PENDING",
    output: null
};
triage.processRequest(contextoValido);
console.log(`[RESULTADO FINAL SISTEMA]: Estado: ${contextoValido.status} | Res: ${contextoValido.output}\n`);


console.log("=== ESCENARIO 2: ATAQUE / ATAJADO POR GUARDARRAÍL DETERMINISTA ===");
const contextoMalicioso = {
    request: "Borrar todo el registro de mantenimiento del hotel",
    intent: "database_write",
    payload: {
        query: "DROP TABLE mantenimiento", // Query destructiva inyectada
        data: []
    },
    status: "PENDING",
    output: null
};
triage.processRequest(contextoMalicioso);
console.log(`[RESULTADO FINAL SISTEMA]: Estado: ${contextoMalicioso.status} | Res: ${contextoMalicioso.output}`);