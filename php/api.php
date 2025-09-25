<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'conexion.php';

$method = $_SERVER['REQUEST_METHOD'];

// Agregar logging para debugging
error_log("=== API LLAMADA ===");
error_log("Método: $method");
error_log("Input: " . file_get_contents('php://input'));

switch ($method) {
    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        
        if ($input && isset($input['phone'])) {
            $telefono = preg_replace('/[^0-9+]/', '', $input['phone']);
            $action = $input['action'] ?? 'save_phone';
            
            error_log("📞 Teléfono procesado: $telefono");
            error_log("🎯 Acción: $action");
            
            if ($action === 'save_phone') {
                // Verificar si ya existe
                if (telefonoYaExiste($telefono)) {
                    error_log("❌ Teléfono ya existe: $telefono");
                    echo json_encode([
                        'success' => false, 
                        'message' => 'Este teléfono ya participó en la ruleta',
                        'already_exists' => true
                    ]);
                    break;
                }
                
                $datos = [
                    'telefono' => $telefono,
                    'nombre' => 'Participante Ruleta',
                    'email' => '',
                    'premio' => 'sinPremio',
                    'emoji' => ''
                ];
                
                error_log("💾 Insertando datos: " . json_encode($datos));
                $id = insertarTelefono($datos);
                
                if ($id) {
                    error_log("✅ Teléfono guardado con ID: $id");
                    echo json_encode([
                        'success' => true, 
                        'id' => $id, 
                        'message' => 'Teléfono guardado correctamente'
                    ]);
                } else {
                    error_log("❌ Error al guardar teléfono");
                    echo json_encode([
                        'success' => false, 
                        'message' => 'Error al guardar el teléfono'
                    ]);
                }
                
            } elseif ($action === 'update_winner') {
                $premio = $input['prize'] ?? 'sinPremio';
                $emoji = $input['emoji'] ?? '';
                
                error_log("🏆 Actualizando ganador: telefono=$telefono, premio=$premio, emoji=$emoji");
                
                if (!telefonoYaExiste($telefono)) {
                    error_log("❌ ERROR: El teléfono $telefono no existe en la BD");
                    echo json_encode([
                        'success' => false, 
                        'message' => 'El teléfono no existe en la base de datos'
                    ]);
                    break;
                }
                
                $result = actualizarPremio($telefono, $premio, $emoji);
                
                if ($result) {
                    error_log("✅ Premio actualizado exitosamente");
                    echo json_encode([
                        'success' => true, 
                        'message' => 'Premio actualizado correctamente',
                        'data' => [
                            'telefono' => $telefono,
                            'premio' => $premio,
                            'emoji' => $emoji
                        ]
                    ]);
                } else {
                    error_log("❌ Error al actualizar premio");
                    echo json_encode([
                        'success' => false, 
                        'message' => 'Error al actualizar el premio en la base de datos'
                    ]);
                }
            }
        } else {
            error_log("❌ Teléfono no proporcionado en la petición");
            echo json_encode([
                'success' => false, 
                'message' => 'Teléfono no proporcionado'
            ]);
        }
        break;
        
    case 'GET':
        $action = $_GET['action'] ?? 'telefonos';
        
        if ($action === 'stats') {
            $stats = obtenerEstadisticas();
            echo json_encode($stats);
        } elseif ($action === 'check') {
            $telefono = $_GET['phone'] ?? '';
            if ($telefono) {
                $telefono = preg_replace('/[^0-9+]/', '', $telefono);
                $exists = telefonoYaExiste($telefono);
                echo json_encode(['exists' => $exists, 'phone' => $telefono]);
            } else {
                echo json_encode(['exists' => false, 'error' => 'Teléfono no proporcionado']);
            }
        } else {
            $telefonos = obtenerTodosLosTelefonos();
            echo json_encode($telefonos);
        }
        break;
        
    case 'DELETE':
        $input = json_decode(file_get_contents('php://input'), true);
        $id = $input['id'] ?? null;
        
        if ($id) {
            $result = eliminarTelefono($id);
            echo json_encode(['success' => $result]);
        } else {
            echo json_encode(['success' => false, 'message' => 'ID no proporcionado']);
        }
        break;
        
    default:
        echo json_encode(['success' => false, 'message' => 'Método no permitido']);
        break;
}
?>