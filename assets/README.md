# Hybrid `.GLB` Excavator Assets

Taruh model 3D excavator kamu di folder ini dengan nama:

```text
assets/excavator.glb
```

Saat halaman dibuka lewat local server (misal `python3 -m http.server 8080` atau `npx serve`), simulator akan **otomatis mendeteksi dan memuat `assets/excavator.glb`** dalam mode Hybrid, sambil tetap mempertahankan seluruh **6 modul sensor TerraCortex** (`PS1–PS4`, `MPU6050`, `NTC`, `Bucket Encoder`, `ESP32 DevKit C V4`, `In-Cab HMI`), **X-Ray Cutaway**, **3D leader lines**, dan **Dark Mining Command HUD**.

## Cara Cepat Coba Tanpa Simpan File
Kamu juga bisa langsung klik tombol **`LOAD .GLB`** di pojok kanan atas HUD, atau **drag & drop file `.glb` / `.gltf`** langsung ke jendela browser!

## Tips Memilih / Menyiapkan `.GLB` Excavator
1. **Cari di Sketchfab** (filter *Downloadable*, format `.glb`, kata kunci `"hydraulic excavator"`, `"mining excavator"`, atau `"crawler excavator"`).
2. **Supaya Boom / Arm / Bucket bisa ikut bergerak otomatis**, pastikan nama node/mesh di Blender mengandung kata:
   - `turret` / `upper` / `house` / `body`
   - `boom`
   - `arm` / `stick` / `dipper`
   - `bucket`
3. Kalau file `.glb` hanya 1 mesh menyatu, simulator tetap bekerja mulus — gunakan slider **GLB Shell Opacity (X-Ray Cutaway)** di modal `LOAD .GLB` agar sensor-sensor TerraCortex di dalamnya tetap terlihat jelas.
4. Kalau arah hadap `.glb` beda sumbu, klik tombol **Yaw Orientation (`0° / 90° / 180° / 270°`)** di modal `LOAD .GLB`.
