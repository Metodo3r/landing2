<?php
// Configuración de la base de datos
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "ruleta_landing";

// Crear conexión
try {
    $pdo = new PDO("mysql:host=$servername;dbname=$dbname;charset=utf8", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $e) {
    die("Error de conexión: " . $e->getMessage());
}

// Función para insertar teléfono - CORREGIDA
function insertarTelefono($datos) {
    global $pdo;
    
    try {
        $sql = "INSERT INTO telefonos_ruleta (telefono, nombre, email, premio, emoji, ip_address, user_agent) 
                VALUES (:telefono, :nombre, :email, :premio, :emoji, :ip_address, :user_agent)";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            ':telefono' => $datos['telefono'],
            ':nombre' => $datos['nombre'] ?? 'Participante Ruleta',
            ':email' => $datos['email'] ?? '',
            ':premio' => $datos['premio'] ?? 'sinPremio',
            ':emoji' => $datos['emoji'] ?? '',
            ':ip_address' => $_SERVER['REMOTE_ADDR'] ?? '',
            ':user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? ''
        ]);
        
        return $pdo->lastInsertId();
    } catch(PDOException $e) {
        // Logging para debugging
        error_log("❌ Error al insertar teléfono: " . $e->getMessage());
        error_log("📱 Datos que se intentaron insertar: " . json_encode($datos));
        
        // Si es error de duplicado, devolver ID existente
        if ($e->getCode() == 23000) {
            $stmt = $pdo->prepare("SELECT id FROM telefonos_ruleta WHERE telefono = :telefono");
            $stmt->execute([':telefono' => $datos['telefono']]);
            $result = $stmt->fetch();
            return $result ? $result['id'] : false;
        }
        return false;
    }
}

// Función para verificar si un teléfono ya existe
function telefonoYaExiste($telefono) {
    global $pdo;
    
    try {
        $sql = "SELECT COUNT(*) as count FROM telefonos_ruleta WHERE telefono = :telefono";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([':telefono' => $telefono]);
        $result = $stmt->fetch();
        return $result['count'] > 0;
    } catch(PDOException $e) {
        error_log("Error al verificar teléfono: " . $e->getMessage());
        return false;
    }
}

// Función para obtener todos los teléfonos
function obtenerTodosLosTelefonos() {
    global $pdo;
    
    try {
        $sql = "SELECT * FROM telefonos_ruleta ORDER BY fecha_registro DESC";
        $stmt = $pdo->query($sql);
        return $stmt->fetchAll();
    } catch(PDOException $e) {
        error_log("Error al obtener teléfonos: " . $e->getMessage());
        return [];
    }
}

// Función para obtener estadísticas
function obtenerEstadisticas() {
    global $pdo;
    
    try {
        $stats = [];
        
        // Total de teléfonos
        $stmt = $pdo->query("SELECT COUNT(*) as total FROM telefonos_ruleta");
        $stats['total'] = $stmt->fetch()['total'];
        
        // Teléfonos de hoy
        $stmt = $pdo->query("SELECT COUNT(*) as hoy FROM telefonos_ruleta WHERE DATE(fecha_registro) = CURDATE()");
        $stats['hoy'] = $stmt->fetch()['hoy'];
        
        // Total de premios ganados (no sin premio)
        $stmt = $pdo->query("SELECT COUNT(*) as premios FROM telefonos_ruleta WHERE premio != 'sinPremio'");
        $stats['premios'] = $stmt->fetch()['premios'];
        
        // Tasa de conversión
        $stats['conversion'] = $stats['total'] > 0 ? round(($stats['premios'] / $stats['total']) * 100, 1) : 0;
        
        return $stats;
    } catch(PDOException $e) {
        error_log("Error al obtener estadísticas: " . $e->getMessage());
        return ['total' => 0, 'hoy' => 0, 'premios' => 0, 'conversion' => 0];
    }
}

// Función para eliminar un teléfono
function eliminarTelefono($id) {
    global $pdo;
    
    try {
        $sql = "DELETE FROM telefonos_ruleta WHERE id = :id";
        $stmt = $pdo->prepare($sql);
        return $stmt->execute([':id' => $id]);
    } catch(PDOException $e) {
        error_log("Error al eliminar teléfono: " . $e->getMessage());
        return false;
    }
}

// Función para actualizar el premio de un teléfono existente
function actualizarPremio($telefono, $premio, $emoji) {
    global $pdo;
    
    try {
        error_log("🎯 Actualizando premio: telefono=$telefono, premio=$premio, emoji=$emoji");
        
        $sql = "UPDATE telefonos_ruleta 
                SET premio = :premio, emoji = :emoji, fecha_registro = NOW()
                WHERE telefono = :telefono";
        
        $stmt = $pdo->prepare($sql);
        $result = $stmt->execute([
            ':telefono' => $telefono,
            ':premio' => $premio,
            ':emoji' => $emoji
        ]);
        
        $rowsAffected = $stmt->rowCount();
        error_log("✅ Filas afectadas: $rowsAffected");
        
        if ($result && $rowsAffected > 0) {
            error_log("🏆 Premio actualizado exitosamente");
            return true;
        } else {
            error_log("❌ No se encontró el teléfono para actualizar: $telefono");
            return false;
        }
    } catch(PDOException $e) {
        error_log("❌ Error al actualizar premio: " . $e->getMessage());
        return false;
    }
}
?>