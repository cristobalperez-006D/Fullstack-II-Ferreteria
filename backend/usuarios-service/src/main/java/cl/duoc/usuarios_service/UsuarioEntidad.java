package cl.duoc.usuarios_service;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "usuarios")
public class UsuarioEntidad {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, length = 80) private String nombre;
    @Column(nullable = false, length = 80) private String apellido;
    @Column(nullable = false, unique = true, length = 12) private String rut;
    @Column(nullable = false, unique = true, length = 190) private String correo;
    @Column(nullable = false, length = 16) private String telefono;
    @Column(name = "fecha_nacimiento", nullable = false) private LocalDate fechaNacimiento;
    @Column(name = "password_hash", nullable = false, length = 100) private String passwordHash;
    @Column(nullable = false, length = 16) private String rol;

    protected UsuarioEntidad() {}
    public UsuarioEntidad(String nombre, String apellido, String rut, String correo, String telefono,
                          LocalDate fechaNacimiento, String passwordHash, String rol) {
        this.nombre=nombre; this.apellido=apellido; this.rut=rut; this.correo=correo;
        this.telefono=telefono; this.fechaNacimiento=fechaNacimiento; this.passwordHash=passwordHash; this.rol=rol;
    }
    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public String getApellido() { return apellido; }
    public String getRut() { return rut; }
    public String getCorreo() { return correo; }
    public String getTelefono() { return telefono; }
    public LocalDate getFechaNacimiento() { return fechaNacimiento; }
    public String getPasswordHash() { return passwordHash; }
    public String getRol() { return rol; }
    public void setRol(String rol) { this.rol=rol; }
}
