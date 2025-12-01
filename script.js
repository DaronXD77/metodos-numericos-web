// Obtener elementos del DOM
const inputFuncion = document.getElementById("funcion");
const inputTol = document.getElementById("tol");
const inputMax = document.getElementById("maxIter");

// Botones
document.getElementById("btnBiseccion").onclick = ejecutarBiseccion;
document.getElementById("btnNewton").onclick = ejecutarNewton;
document.getElementById("btnSecante").onclick = ejecutarSecante;

// -----------------------
// Funcion generadora
// -----------------------
function crearFuncion(expr) {
    try {
        const node = math.parse(expr);
        const compiled = node.compile();
        return x => compiled.evaluate({ x });
    } catch (error) {
        alert("Error en la función: " + error);
        throw error;
    }
}

// -----------------------
// Metodo de Biseccion
// -----------------------
function ejecutarBiseccion() {
    const f = crearFuncion(inputFuncion.value);
    const a0 = parseFloat(document.getElementById("bisA").value);
    const b0 = parseFloat(document.getElementById("bisB").value);
    const tol = parseFloat(inputTol.value);
    const max = parseInt(inputMax.value);

    let a = a0, b = b0;

    let fa = f(a), fb = f(b);
    if (fa * fb > 0) {
        alert("No hay cambio de signo en [a, b]");
        return;
    }

    let datos = [];
    for (let i = 0; i < max; i++) {
        let m = (a + b) / 2;
        let fm = f(m);
        datos.push([i, a, b, m, fm]);

        if (Math.abs(fm) < tol) break;

        if (fa * fm < 0) {
            b = m;
            fb = fm;
        } else {
            a = m;
            fa = fm;
        }
    }

    mostrarTabla("resultado", datos, ["i","a","b","m","f(m)"]);
    graficarFuncion(f);
    graficarAproximacion(datos.map(row => row[3])); // toma m
    alert("Raíz aproximada (Bisección): " + datos[datos.length - 1][3]);
}

// -----------------------
// Metodo de Newton
// -----------------------
function ejecutarNewton() {
    const f = crearFuncion(inputFuncion.value);
    const df = math.derivative(inputFuncion.value, "x").compile();
    const x0 = parseFloat(document.getElementById("newX0").value);
    const tol = parseFloat(inputTol.value);
    const max = parseInt(inputMax.value);

    let x = x0;
    let datos = [];

    for (let i = 0; i < max; i++) {
        let fx = f(x);
        let dfx = df.evaluate({ x });

        datos.push([i, x, fx, dfx]);

        if (Math.abs(fx) < tol) break;
        x = x - fx / dfx;
    }

    mostrarTabla("resultado", datos, ["i","x","f(x)","f'(x)"]);
    graficarFuncion(f);
    graficarAproximacion(datos.map(row => row[1])); // toma x
    alert("Raíz aproximada (Newton): " + x);
}

// -----------------------
// Metodo de la Secante
// -----------------------
function ejecutarSecante() {
    const f = crearFuncion(inputFuncion.value);
    let x0 = parseFloat(document.getElementById("secX0").value);
    let x1 = parseFloat(document.getElementById("secX1").value);
    const tol = parseFloat(inputTol.value);
    const max = parseInt(inputMax.value);

    let datos = [];

    for (let i = 0; i < max; i++) {
        let fx0 = f(x0);
        let fx1 = f(x1);

        datos.push([i, x0, fx0]);

        if (Math.abs(fx1) < tol) break;

        let x2 = x1 - fx1 * (x1 - x0) / (fx1 - fx0);
        x0 = x1;
        x1 = x2;
    }

    mostrarTabla("resultado", datos, ["i","x","f(x)"]);
    graficarFuncion(f);
    graficarAproximacion(datos.map(row => row[1])); // toma x
    alert("Raíz aproximada (Secante): " + x1);
}

// -----------------------
// Mostrar tabla
// -----------------------
function mostrarTabla(id, datos, headers) {
    const div = document.getElementById(id);
    let html = "<table class='tabla'><tr>";

    headers.forEach(h => html += "<th>" + h + "</th>");
    html += "</tr>";

    datos.forEach(row => {
        html += "<tr>";
        row.forEach(col => html += `<td>${col}</td>`);
        html += "</tr>";
    });

    html += "</table>";
    div.innerHTML = html;
}

function graficarFuncion(f) {
    let xs = [];
    let ys = [];

    for (let x = -5; x <= 10; x += 0.1) {
        xs.push(x);
        ys.push(f(x));
    }

    const data = [{
        x: xs,
        y: ys,
        mode: 'lines',
        name: 'f(x)'
    }];

    const layout = {
        title: 'Gráfico de la función',
        xaxis: { title: 'x' },
        yaxis: { title: 'f(x)' }
    };

    Plotly.newPlot('plot-func', data, layout);
}

function graficarAproximacion(apros) {
    let iters = apros.map((v, i) => i);
    const data = [{
        x: iters,
        y: apros,
        mode: 'lines+markers',
        name: 'Aproximación'
    }];

    const layout = {
        title: 'Aproximación de la raíz',
        xaxis: { title: 'Iteración' },
        yaxis: { title: 'Valor' }
    };

    Plotly.newPlot('plot-aprox', data, layout);
}

