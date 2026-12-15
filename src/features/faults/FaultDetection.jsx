export default function FaultDetection() {
  return (
    <section className="workspace">
      <a href="#/">← Home</a>
      <h1>Fault Detection</h1>
      <h2>No panel readings available</h2>
      <p>Fault classification and estimated energy loss require data from the ESP32.
        The dashboard is not connected to a panel data source yet.</p>
      <a href="#/manage">Check system connections →</a>
    </section>
  )
}
