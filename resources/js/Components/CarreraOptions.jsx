const carrerasFicct = [
    'Ingeniería en Sistemas',
    'Ingeniería en Redes y Telecomunicaciones',
    'Ingeniería Informática',
    'Ingeniería Robótica',
];

export default function CarreraOptions() {
    return carrerasFicct.map((carrera) => (
        <option key={carrera} value={carrera}>
            {carrera}
        </option>
    ));
}
