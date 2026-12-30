import React, { useEffect, useState, useMemo, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTasks } from "../context/TasksContext";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import "./taskformpage.css";
import Swal from "sweetalert2";
import ComponentCard from "../components/common/ComponentCard";
import Button from "../components/common/Button";

// Importar los componentes de formulario modulares
import LocalComercialForm from "./LocalComercialForm";
import EventoParticularForm from "./EventoParticularForm";
import IntendenciaForm from "./IntendenciaForm";

// Mapeo de Nombres de Archivos (Mantenido)
const FILE_NAME_MAP = {
    notaSolicitud: "Nota de Solicitud",
    habilitacionMunicipal: "Copia Habilitación Municipal",
    actaInspeccion: "Acta de Inspección / Bromatología",
    ddjjDistancias: "Declaración Jurada de Distancias",
    ddjjHigiene: "Declaración Jurada de Higiene y Seguridad",
    fotocopiaDni: "Fotocopia de DNI",
    informeSocioAmbiental: "Informe Socio Ambiental",
    certificadoAntecedentes: "Certificado de Antecedentes",
    propiedadInmueble: "Comprobante de Propiedad del Inmueble",
    planContingencia: "Plan de Contingencia / Constancia Bomberos",
    notaSolicitudJuridica: "Solicitud (Jurídica)",
    habilitacionMunicipalJuridica: "Constancia Habilitación Municipal (Jurídica)",
    estatutoSocial: "Estatuto Social",
    actaAsamblea: "Acta de Asamblea",
    actaComisionDirectiva: "Acta de Comisión Directiva",
    ddjjDistanciasJuridica: "Declaración Distancias (Jurídica)",
    fotocopiaDniAutorizado: "Fotocopia DNI Autorizado",
    certificadoAntecedentesAutorizado: "Certificado Antecedentes Autorizado",
    informeSocioAmbientalJuridica: "Informe Socio Ambiental (Jurídica)",
    medidasSeguridad: "Constancia de Medidas de Seguridad/Higiene",
    planContingenciaJuridica: "Plan de Contingencia / Bomberos (Jurídica)",
    paseElevacionIntendente: "Pase de Elevación",
    autorizacionMunicipal: "Autorización Municipal",
    fotocopiaDniEvento: "Fotocopia de DNI (Evento)",
    certificadoAntecedentesEvento: "Certificado de Antecedentes (Evento)",
    autorizacionPropietario: "Autorización del Propietario del Lugar",
};

// Función de ayuda para obtener el nombre legible o el nombre de archivo por defecto (Mantenido)
const getFriendlyFileName = (filename) => {
    const keyMatch = filename.match(/^([a-zA-Z]+)/);
    if (keyMatch && FILE_NAME_MAP[keyMatch[1]]) {
        return FILE_NAME_MAP[keyMatch[1]];
    }
    return filename;
};



// Función para obtener las claves de campo válidas (Mantenido)
const getMappedFileKeys = (expendio, persona) => {
    if (expendio === "Local Comercial") {
        if (persona === "Física") return ["notaSolicitud", "habilitacionMunicipal", "actaInspeccion", "ddjjDistancias", "ddjjHigiene", "fotocopiaDni", "informeSocioAmbiental", "certificadoAntecedentes", "propiedadInmueble", "planContingencia"];
        if (persona === "Jurídica") return ["notaSolicitudJuridica", "habilitacionMunicipalJuridica", "estatutoSocial", "actaAsamblea", "actaComisionDirectiva", "ddjjDistanciasJuridica", "fotocopiaDniAutorizado", "certificadoAntecedentesAutorizado", "medidasSeguridad", "planContingenciaJuridica"];
    }
    if (expendio === "Evento Particular") return ["paseElevacionIntendente", "autorizacionMunicipal", "fotocopiaDniEvento", "certificadoAntecedentesEvento", "autorizacionPropietario"];
    if (expendio === "Intendencia") return ["paseElevacionIntendente"];
    return [];
};


function TaskFormPageEdit() {
    const formRef = useRef(null);
    const scrollRef = useRef(null);
    const {
        register,
        handleSubmit,
        setValue,
        control,
        watch,
        setFocus,
        formState: { errors },
    } = useForm();
    const { getTask, updateTask } = useTasks();
    const navigate = useNavigate();
    const params = useParams();
    const isEdit = !!params.id;

    const [taskData, setTaskData] = useState(null);
    const [filesToRemove, setFilesToRemove] = useState([]);
    const formValues = useWatch({ control });
    const tipoExpendioWatch = formValues?.expendio;
    const tipoPersonaWatch = formValues?.persona;
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [filesToAdd, setFilesToAdd] = useState({}); // Nuevo estado para archivos a agregar

    // ⬅️ useRef para rastrear si ya cargamos esta tarea
    const loadedTaskId = useRef(null);
    const isLoadingTask = useRef(false);

    // ... (nroExpedienteParts y apiUrl se mantienen) ...
    const [nroExpedienteParts, setNroExpedienteParts] = useState({
        correlativo: "",
        codigoOrganismo: "",
        anio: "",
    });

    const apiUrl = import.meta.env.VITE_API_ARCHIVO;

    // Obtener los fieldnames válidos para el formulario actual (Mantenido)
    const currentMappedFieldnames = useMemo(() => {
        return getMappedFileKeys(tipoExpendioWatch, tipoPersonaWatch);
    }, [tipoExpendioWatch, tipoPersonaWatch]);


    const existingFilesMap = useMemo(() => {
        return selectedFiles.reduce((map, file) => {
            const filename = file.filename || "";
            // Aseguramos que el fieldname se obtenga correctamente
            const inferredFieldname = file.fieldname || filename.split('_')[0].split('-')[0];

            if (inferredFieldname) {
                file.fieldname = inferredFieldname;
                map[inferredFieldname] = file;
            }
            return map;
        }, {});
    }, [selectedFiles]);

    // ... (handleTipoExpendioChange, handleTipoPersonaChange, handleLocalidadChange se mantienen) ...
    const handleTipoExpendioChange = (e) => {
        const selectedExpendio = e.target.value;
        setValue("expendio", selectedExpendio);
        if (selectedExpendio === "Evento Particular") {
            setValue("persona", "Física");
            // Clear codigoOrganismo when switching to Evento Particular
            setNroExpedienteParts(prev => ({ ...prev, codigoOrganismo: "" }));
        } else if (selectedExpendio === "Local Comercial") {
            setValue("persona", "");
        } else if (selectedExpendio === "Intendencia") {
            setValue("persona", "Física");
        }
    };
    const handleTipoPersonaChange = (e) => {
        setValue("persona", e.target.value);
    };

    const handleLocalidadChange = (e) => {
        setValue("localidad", e.target.value);
    };

    // Nueva función para agregar archivos a un campo existente (fusionar)
    const addFilesToField = (fieldKey, newFiles) => {
        console.log('🟢 addFilesToField llamado:', { fieldKey, newFiles, length: newFiles?.length });

        if (newFiles && newFiles.length > 0) {
            setFilesToAdd(prev => {
                const existingFiles = prev[fieldKey] || [];
                const combinedFiles = [...existingFiles, ...Array.from(newFiles)];

                console.log('📁 Archivos combinados:', {
                    fieldKey,
                    prevCount: existingFiles.length,
                    newCount: newFiles.length,
                    totalCount: combinedFiles.length,
                    files: combinedFiles.map(f => f.name)
                });

                const newState = {
                    ...prev,
                    [fieldKey]: combinedFiles
                };

                console.log('✅ Nuevo estado filesToAdd:', newState);
                return newState;
            });
        } else {
            console.warn('⚠️ newFiles está vacío o es null');
        }
    };

    // Función para remover un archivo de la lista de archivos a agregar
    const removeFileToAdd = (fieldKey, fileIndex) => {
        setFilesToAdd(prev => {
            const files = prev[fieldKey] || [];
            const newFiles = files.filter((_, index) => index !== fileIndex);
            if (newFiles.length === 0) {
                const { [fieldKey]: removed, ...rest } = prev;
                return rest;
            }
            return {
                ...prev,
                [fieldKey]: newFiles
            };
        });
    };

    const removeExistingFileByKey = (fileId, fieldKey) => { // ⬅️ Asegúrate de que acepta fieldKey
        const fileIdString = fileId.toString();
        setValue(fieldKey, null, { shouldValidate: true });

        setFilesToRemove((prev) =>
            prev.includes(fileIdString) ? prev : [...prev, fileIdString]
        );

        setSelectedFiles((prevFiles) =>
            prevFiles.filter((file) => file.id.toString() !== fileIdString)
        );

        // 🔑 LA CORRECCIÓN: Limpiar el valor del campo en React Hook Form (RHF).
        // Esto es crucial. Le dice a RHF que el campo 'autorizacionPropietario' está vacío.
        setValue(fieldKey, null, { shouldValidate: true });
    };
    // 🔑 Carga de tarea (Mantenido)
    useEffect(() => {
        async function loadTask() {
            console.log('🔄 useEffect ejecutado - params.id:', params.id);

            if (params.id) {
                // ⮅️ PREVENIR RECARGA: Si ya cargamos esta tarea o estamos cargando, salir
                if (loadedTaskId.current === params.id || isLoadingTask.current) {
                    console.log('⏭️ Task ya cargada o cargando, saltando recarga');
                    return;
                }

                console.log('📥 Cargando nueva tarea...');
                isLoadingTask.current = true;
                loadedTaskId.current = params.id;

                // ⬅️ COMENTADO: NO limpiar filesToAdd/filesToRemove en cada carga
                // Solo se limpian después de guardar exitosamente (ver onSubmit)
                // setFilesToAdd({});
                // setFilesToRemove([]);

                const task = await getTask(params.id);
                isLoadingTask.current = false;

                setTaskData(task);

                // 🔑 1. Establecer los campos CLAVE PRIMERO para forzar la renderización
                if (task.expendio) setValue("expendio", task.expendio);
                if (task.persona) setValue("persona", task.persona);

                // 🔑 2. Carga de Número de Expediente (Manejo defensivo de array/string)
                if (task.nroexpediente) {
                    // Si es un array (por el error anterior), toma la última entrada. Si es string, lo usa directo.
                    const nroExpString = Array.isArray(task.nroexpediente)
                        ? task.nroexpediente[task.nroexpediente.length - 1]
                        : task.nroexpediente;

                    // Manejo del caso donde el array es vacío o nulo
                    if (nroExpString) {
                        const parts = nroExpString.split("/");

                        if (parts.length === 2) {
                            const [correlativoYCod, anio] = parts;
                            const correlativoParts = correlativoYCod.split("-");

                            setNroExpedienteParts({
                                correlativo: correlativoParts[0] || "",
                                codigoOrganismo: correlativoParts[1] || "",
                                anio: anio,
                            });
                        }
                    }
                }

                // 🔑 3. Carga de archivos existentes (IDs como string)
                // ⬅️ CRÍTICO: Solo cargar archivos si aún no los hemos cargado para esta tarea
                if (task.file && task.file.length > 0 && selectedFiles.length === 0) {
                    const loadedFiles = task.file.map(f => ({
                        ...f,
                        id: f.id.toString(),
                        // Aseguramos el fieldname para el mapeo si no viene del backend
                        fieldname: f.fieldname || f.filename.split('_')[0].split('-')[0]
                    }));
                    setSelectedFiles(loadedFiles);
                    console.log(' 📎 Archivos existentes cargados:', loadedFiles.length);
                } else if (selectedFiles.length > 0) {
                    console.log('ℹ️ Archivos ya cargados, manteniendo estado actual');
                } else {
                    console.log('ℹ️ No hay archivos existentes');
                }

                // 4. Mapeo del resto de valores de la tarea a los campos del formulario
                Object.keys(task).forEach((key) => {
                    if (key !== 'file' && key !== 'expendio' && key !== 'persona' && task[key] !== null && task[key] !== undefined) {
                        setValue(key, task[key]);
                    }
                });
            }
        }
        loadTask();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params.id]); // ⬅️ CRÍTICO: Solo params.id como dependencia para evitar re-ejecución

    // 🔑 VALIDACIÓN Y SUBMIT DEL FORMULARIO (Modificado: Archivos son opcionales)
    const onSubmit = handleSubmit(async (data) => {
        // --- ELIMINADO: Validación estricta de archivos faltantes. Ahora son opcionales ---
        /*
        const missingFiles = currentMappedFieldnames.filter(fieldName => {
            const existingFile = existingFilesMap[fieldName];
            const isNewFile = data[fieldName] instanceof FileList && data[fieldName].length > 0;
            return !existingFile && !isNewFile;
        });

        if (missingFiles.length > 0) {
            // ... (Bloque de alerta y scroll eliminado) ...
            return; // Detener el submit
        }
        */

        // --- CONTINÚA EL PROCESO DE SUBMIT (Archivos opcionales) ---
        try {
            Swal.fire({
                title: "Cargando...",
                text: "Por favor, espere mientras se actualiza el registro.",
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                },
            });

            const formData = new FormData();
            const existingFilesToKeep = [];

            // 1. Añadir el número de expediente (ahora siempre como un único string)
            if (
                nroExpedienteParts.correlativo ||
                nroExpedienteParts.codigoOrganismo ||
                nroExpedienteParts.anio
            ) {
                const fullNroExpediente =
                    `${nroExpedienteParts.correlativo || ""}` +
                    (nroExpedienteParts.codigoOrganismo
                        ? `-${nroExpedienteParts.codigoOrganismo}`
                        : "") +
                    (nroExpedienteParts.anio ? `/${nroExpedienteParts.anio}` : "");

                if (fullNroExpediente.trim() !== "/" && fullNroExpediente.trim() !== "-/") {
                    // nroexpediente es un único string para ser reemplazado en el backend
                    formData.append("nroexpediente", fullNroExpediente);
                }
            }

            // 2. DETERMINAR QUÉ ARCHIVOS EXISTENTES SE DEBEN MANTENER (LÓGICA AUTOMATIZADA)
            if (taskData && taskData.file) {
                taskData.file.forEach(file => {
                    // Usamos el fieldname asegurado en la carga
                    const fileFieldname = file.fieldname || file.filename.split('_')[0].split('-')[0];
                    const isRelevantField = currentMappedFieldnames.includes(fileFieldname);
                    const isMarkedForRemoval = filesToRemove.includes(file.id.toString());

                    // Solo mantenemos archivos si son relevantes y no han sido eliminados manualmente
                    if (isRelevantField && !isMarkedForRemoval) {
                        existingFilesToKeep.push({
                            id: file.id.toString(),
                            fieldname: fileFieldname
                        });
                    }
                });
            }

            // 3. Lógica de procesamiento de DATOS Y ARCHIVOS NUEVOS
            Object.keys(data).forEach((key) => {
                const value = data[key];

                // 3a. Manejo de ARCHIVOS NUEVOS (Sustitución Automática)
                if (value instanceof FileList && value.length > 0) {
                    Array.from(value).forEach((file) => {
                        formData.append(key, file);
                    });

                    // Si se sube un nuevo archivo para REEMPLAZAR, eliminamos el archivo antiguo del mismo fieldname de la lista a mantener.
                    const indexToRemove = existingFilesToKeep.findIndex(ef => ef.fieldname === key);
                    if (indexToRemove !== -1) {
                        existingFilesToKeep.splice(indexToRemove, 1);
                    }
                }

                // 3b. Manejo de DATOS DE TEXTO/OTROS
                else if (
                    key !== "correlativo" &&
                    key !== "codigoOrganismo" &&
                    key !== "anio" &&
                    value !== null &&
                    value !== undefined &&
                    !(value instanceof FileList) &&
                    key !== 'nroexpediente' // Ya lo manejamos al inicio
                ) {
                    formData.append(key, value);
                }
            });

            // 3c. Manejo de ARCHIVOS A AGREGAR (Fusión - nuevos archivos que se suman a los existentes)
            console.log('🔍 Procesando filesToAdd:', filesToAdd);
            Object.keys(filesToAdd).forEach((fieldKey) => {
                const filesToAddForField = filesToAdd[fieldKey];
                console.log(`  Campo ${fieldKey}:`, filesToAddForField);
                if (filesToAddForField && filesToAddForField.length > 0) {
                    console.log(`    ✅ Agregando ${filesToAddForField.length} archivos`);
                    filesToAddForField.forEach((file) => {
                        console.log(`      - ${file.name}`);
                        formData.append(fieldKey, file);
                    });
                    // NO eliminamos los archivos existentes de existingFilesToKeep
                    // porque queremos fusionar, no reemplazar
                } else {
                    console.log(`    ⚠️ No hay archivos para agregar`);
                }
            });

            // 4. ADJUNTAR LAS LISTAS PARA EL BACKEND
            formData.append("existingFilesToKeep", JSON.stringify(existingFilesToKeep));
            formData.append("filesToRemove", JSON.stringify(filesToRemove));

            // ⬅️ NUEVO: Enviar lista de campos que necesitan fusión de PDFs
            const fieldsToMerge = Object.keys(filesToAdd).filter(key => filesToAdd[key] && filesToAdd[key].length > 0);
            formData.append("fieldsToMerge", JSON.stringify(fieldsToMerge));

            // ⮅️ DEBUG: Mostrar qué se está enviando al backend
            console.log('📤 ENVIANDO AL BACKEND:');
            console.log('  existingFilesToKeep:', existingFilesToKeep);
            console.log('  filesToRemove:', filesToRemove);
            console.log('  filesToAdd:', filesToAdd);
            console.log('  fieldsToMerge:', fieldsToMerge);

            // Mostrar todos los archivos en formData
            console.log('  Archivos en formData:');
            for (let pair of formData.entries()) {
                if (pair[1] instanceof File) {
                    console.log(`    ${pair[0]}: ${pair[1].name}`);
                }
            }

            if (params.id) {
                await updateTask(params.id, formData);
                Swal.close();
                Swal.fire({
                    title: "¡Éxito!",
                    text: "Registro actualizado correctamente.",
                    icon: "success",
                    timer: 2000,
                    showConfirmButton: false,
                });
            }

            setFilesToRemove([]);
            setFilesToAdd({}); // Limpiar archivos a agregar
            navigate("/task");
        } catch (error) {
            Swal.close();
            console.error("Error al actualizar el registro:", error);
            const errorMessage =
                error?.response?.data?.message ||
                "Ocurrió un error al actualizar el registro. Por favor, inténtelo de nuevo.";
            Swal.fire({
                title: "Error",
                text: errorMessage,
                icon: "error",
            });
        }
    });
    // ... (handleNroExpedienteChange se mantiene) ...
    const handleNroExpedienteChange = (e, field) => {
        const { value } = e.target;
        setNroExpedienteParts((prevParts) => ({ ...prevParts, [field]: value }));
    };

    return (
        <div ref={scrollRef} className="max-w-4xl mx-auto space-y-6 font-outfit">
            <ComponentCard
                title="Editar Registro de Expediente"
                description="Actualización de datos y documentación adjunta del trámite"
                headerAction={
                    <Link to="/task">
                        <Button
                            variant="secondary"
                            size="sm"
                            icon={<FontAwesomeIcon icon={faArrowLeft} />}
                        >
                            Volver a Expedientes
                        </Button>
                    </Link>
                }
            >
                {/* Asignar la referencia al formulario */}
                <form ref={formRef} onSubmit={onSubmit} className="space-y-4">
                    <div>
                        <label
                            htmlFor="nroexpediente"
                            className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5"
                        >
                            Número de Expediente
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                name="nroexpediente-correlativo"
                                value={nroExpedienteParts.correlativo || ""}
                                onChange={(e) => handleNroExpedienteChange(e, "correlativo")}
                                className="w-1/3 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 outline-none transition shadow-theme-xs font-mono font-medium"
                                placeholder="Correlativo"
                            />
                            {tipoExpendioWatch === "Local Comercial" && (
                                <>
                                    <span className="text-gray-400 text-xl font-bold">-</span>
                                    <input
                                        type="text"
                                        name="nroexpediente-codigoOrganismo"
                                        value={nroExpedienteParts.codigoOrganismo || ""}
                                        onChange={(e) => handleNroExpedienteChange(e, "codigoOrganismo")}
                                        className="w-1/3 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 outline-none transition shadow-theme-xs font-mono font-medium"
                                        placeholder="Cod. Organismo"
                                    />
                                </>
                            )}
                            <span className="text-gray-400 text-xl font-bold">/</span>
                            <input
                                type="text"
                                name="nroexpediente-anio"
                                value={nroExpedienteParts.anio || ""}
                                onChange={(e) => handleNroExpedienteChange(e, "anio")}
                                className="w-1/3 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 outline-none transition shadow-theme-xs font-mono font-medium"
                                placeholder="Año"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="expendio"
                            className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5"
                        >
                            Tipo de Expendio de Bebidas
                        </label>
                        <select
                            id="expendio"
                            {...register("expendio", { required: true })}
                            onChange={handleTipoExpendioChange}
                            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 outline-none transition shadow-theme-xs cursor-pointer"
                        >
                            <option value="">Seleccione un tipo de Expendio de Bebidas</option>
                            <option value="Evento Particular">Evento Particular</option>
                            <option value="Local Comercial">
                                Habilitación de Venta de Bebidas para Local Comercial
                            </option>
                            <option value="Intendencia">Intendencia</option>
                        </select>
                    </div>

                    {/* Renderizado Condicional de Evento Particular */}
                    {tipoExpendioWatch === "Evento Particular" && (
                        <EventoParticularForm
                            register={register}
                            errors={errors}
                            handleLocalidadChange={handleLocalidadChange}
                            watch={watch}
                            existingFilesMap={existingFilesMap}
                            removeExistingFile={removeExistingFileByKey}
                            setFocus={setFocus}
                            apiUrl={apiUrl}
                            isEdit={isEdit}
                            addFilesToField={addFilesToField}
                            filesToAdd={filesToAdd}
                            removeFileToAdd={removeFileToAdd}
                        />
                    )}

                    {/* Renderizado Condicional de Local Comercial */}
                    {tipoExpendioWatch === "Local Comercial" && (
                        <LocalComercialForm
                            register={register}
                            errors={errors}
                            tipoPersona={tipoPersonaWatch}
                            handleTipoPersonaChange={handleTipoPersonaChange}
                            handleLocalidadChange={handleLocalidadChange}
                            watch={watch}
                            setValue={setValue}
                            existingFilesMap={existingFilesMap}
                            removeExistingFile={removeExistingFileByKey}
                            setFocus={setFocus}
                            apiUrl={apiUrl}
                            isEdit={isEdit}
                            addFilesToField={addFilesToField}
                            filesToAdd={filesToAdd}
                            removeFileToAdd={removeFileToAdd}
                        />
                    )}

                    {/* Renderizado Condicional de Intendencia */}
                    {tipoExpendioWatch === "Intendencia" && (
                        <IntendenciaForm
                            register={register}
                            errors={errors}
                            handleLocalidadChange={handleLocalidadChange}
                            watch={watch}
                            setValue={setValue}
                            existingFilesMap={existingFilesMap}
                            removeExistingFile={removeExistingFileByKey}
                            setFocus={setFocus}
                            apiUrl={apiUrl}
                            isEdit={isEdit}
                            addFilesToField={addFilesToField}
                            filesToAdd={filesToAdd}
                            removeFileToAdd={removeFileToAdd}
                        />
                    )}

                    <div className="pt-4 border-t border-gray-100">
                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            className="w-full"
                        >
                            Guardar Cambios del Expediente
                        </Button>
                    </div>
                </form>
            </ComponentCard>
        </div>
    );
}

export default TaskFormPageEdit;