let valorCalculado = 0;

document.getElementById("btnCalcular").addEventListener("click", calcularValor);
document.getElementById("btnPagar").addEventListener("click", pagar);

// VALIDAR PLACA
function validarPlaca(placa, tipo) {
    const auto = /^[A-Z]{3}[0-9]{3}$/;
    const moto = /^[A-Z]{3}[0-9]{2}[A-Z]$/;
    return tipo === "Automovil" ? auto.test(placa) : moto.test(placa);
}

// MINUTOS
function calcularMinutos(inicio, fin) {
    return Math.floor((fin - inicio) / (1000 * 60));
}

// ÚLTIMO DÍGITO
function ultimoDigito(placa) {
    return parseInt(placa.replace(/\D/g, '').slice(-1));
}

// PICO Y PLACA (solo carros)
function aplicaPicoYPlaca(fecha, digito) {
    const dia = fecha.getDay();
    const reglas = {
        1: [1,2],
        2: [3,4],
        3: [5,6],
        4: [7,8],
        5: [9,0]
    };
    return reglas[dia]?.includes(digito) || false;
}

// AJUSTE
function ajustar50(valor) {
    return Math.ceil(valor / 50) * 50;
}

// CAMBIO
function calcularCambio(cambio) {
    const den = [50000,20000,10000,5000,2000,1000,500,200,100,50];
    let texto = "";

    for (let d of den) {
        let c = Math.floor(cambio / d);
        if (c > 0) {
            texto += `${c} x $${d} <br>`;
            cambio %= d;
        }
    }
    return texto;
}

// PASO 1: CALCULAR
function calcularValor() {
    const resultado = document.getElementById("resultado");

    try {
        const tipo = document.getElementById("tipoVehiculo").value;
        const placa = document.getElementById("placa").value.trim().toUpperCase();
        const ingreso = new Date(document.getElementById("ingreso").value);
        const salida = new Date(document.getElementById("salida").value);

        resultado.classList.remove("error");

        if (!validarPlaca(placa, tipo)) throw "Placa inválida";
        if (isNaN(ingreso) || isNaN(salida)) throw "Fechas inválidas";
        if (salida <= ingreso) throw "Salida debe ser mayor";

        const minutos = calcularMinutos(ingreso, salida);

        let valor = tipo === "Automovil"
            ? minutos * 110
            : minutos * 80;

        if (tipo === "Automovil") {
            const digito = ultimoDigito(placa);
            if (aplicaPicoYPlaca(ingreso, digito)) {
                valor *= 0.75;
            }
        }

        valorCalculado = ajustar50(valor);

        resultado.innerHTML = `
            ⏱ Tiempo: ${minutos} minutos <br>
            💰 Valor a pagar: $${valorCalculado}
        `;

    } catch (e) {
        resultado.classList.add("error");
        resultado.innerHTML = "⚠️ " + e;
    }
}

// PASO 2: PAGAR
function pagar() {
    const resultado = document.getElementById("resultado");

    try {
        if (valorCalculado === 0) throw "Primero calcule el valor";

        const dinero = parseInt(document.getElementById("dinero").value);

        if (isNaN(dinero)) throw "Ingrese dinero válido";
        if (dinero < valorCalculado) throw "Dinero insuficiente";

        const cambio = dinero - valorCalculado;

        resultado.innerHTML += `
            <br><br>
            💵 Pagó: $${dinero} <br>
            🔄 Cambio: $${cambio} <br><br>
            ${calcularCambio(cambio)}
        `;

    } catch (e) {
        resultado.classList.add("error");
        resultado.innerHTML = "⚠️ " + e;
    }
}