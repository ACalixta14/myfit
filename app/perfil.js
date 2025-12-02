import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { deleteDoc, doc, getDoc, setDoc } from "firebase/firestore";
import { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from "react-native";
import { auth, db } from "./firebase";
import { getSharedStyles } from "./styles";
import { ThemeContext } from "./ThemeContext"; // 💥 NOVO: Importar ThemeContext

export default function Perfil() {
  const { theme } = useContext(ThemeContext); // 💥 CHAVE: Obter tema
  const styles = getSharedStyles(theme); // 💥 CHAVE: Passar tema para estilos
  const dark = theme === "dark";
  
  const router = useRouter();
  const user = auth.currentUser;

  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const [nome, setNome] = useState("");
  const [idade, setIdade] = useState("");
  const [altura, setAltura] = useState("");
  const [peso, setPeso] = useState("");
  const [objetivo, setObjetivo] = useState("");

  // =====================================================================
  // 🔥 Carregar dados do Firestore
  // =====================================================================
  const carregarPerfil = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const ref = doc(db, "users", user.uid, "perfil", "informacoes");
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const data = snap.data();
        setNome(data.nome || "");
        setIdade(data.idade || "");
        setAltura(data.altura || "");
        setPeso(data.peso || "");
        setObjetivo(data.objetivo || "");
      }
    } catch (error) {
      Alert.alert("Erro", "Falha ao carregar perfil.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarPerfil();
    // 💥 CORREÇÃO: Retorno da função de limpeza
    return () => {};
  }, [user]); 

  // =====================================================================
  // 💾 Salvar dados no Firestore
  // =====================================================================
  const salvarPerfil = async () => {
    if (!user) return;
    setSaving(true);

    try {
      const ref = doc(db, "users", user.uid, "perfil", "informacoes");
      await setDoc(ref, {
        nome,
        idade,
        altura,
        peso,
        objetivo,
        atualizadoEm: new Date(),
      }, { merge: true });

      Alert.alert("Sucesso", "Perfil atualizado!");
      setEditMode(false);
    } catch (error) {
      Alert.alert("Erro", "Falha ao salvar perfil.");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  // =====================================================================
  // 🗑️ Deletar dados no Firestore (Ação Auxiliar)
  // =====================================================================
  const deletarPerfil = async () => {
    if (!user) return;

    Alert.alert(
      "Confirmação",
      "Tem certeza que deseja apagar os dados do perfil? Esta ação não pode ser desfeita.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Apagar",
          style: "destructive",
          onPress: async () => {
            try {
              const ref = doc(db, "users", user.uid, "perfil", "informacoes");
              await deleteDoc(ref);
              
              // Limpar estados locais após a exclusão
              setNome("");
              setIdade("");
              setAltura("");
              setPeso("");
              setObjetivo("");

              Alert.alert("Sucesso", "Perfil deletado!");
            } catch (error) {
              Alert.alert("Erro", "Falha ao apagar perfil.");
              console.error(error);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <LinearGradient
        colors={dark ? ["#050509", "#121219", "#181924"] : ["#F9F9F9", "#FFFFFF", "#FFFFFF"]}
        style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]}
      >
        <ActivityIndicator size="large" color="#FF7A2F" />
      </LinearGradient>
    );
  }

  // Cores do Gradiente
  const gradientColors = dark 
    ? ["#050509","#121219","#181924"] 
    : ["#FFFFFF","#FFFFFF","#FFFFFF"];


  return (
    <LinearGradient
      colors={gradientColors}
      style={styles.root}
    >
      <StatusBar barStyle={dark ? "light-content" : "dark-content"} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.heroRow}>
          <Text style={styles.welcome}>Meu Perfil 👤</Text>
          <Text style={styles.subtitle}>
            {user?.email || "Usuário não autenticado."}
          </Text>
        </View>

        {/* ===================================================== */}
        {/* MODO DE EXIBIÇÃO */}
        {/* ===================================================== */}
        {!editMode && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Informações Pessoais</Text>

            <InfoRow styles={styles} label="Nome" value={nome} />
            <InfoRow styles={styles} label="Idade" value={idade} />
            <InfoRow styles={styles} label="Altura" value={`${altura} cm`} />
            <InfoRow styles={styles} label="Peso" value={`${peso} kg`} />
            <InfoRow styles={styles} label="Objetivo" value={objetivo} />

            <Pressable
              style={[styles.primaryBtn, { marginTop: 30 }]}
              onPress={() => setEditMode(true)}
            >
              <LinearGradient
                colors={["#FF7A2F", "#FF4E1A"]}
                style={styles.primaryBtnGradient}
              >
                <Text style={styles.primaryBtnLabel}>Editar Perfil</Text>
              </LinearGradient>
            </Pressable>

             <Pressable
              style={[styles.primaryBtn, { marginTop: 12 }]}
              onPress={deletarPerfil}
            >
              <LinearGradient
                colors={["#DC3545", "#A02C37"]}
                style={styles.primaryBtnGradient}
              >
                <Text style={styles.primaryBtnLabel}>Deletar Perfil</Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}

        {/* ===================================================== */}
        {/* MODO DE EDIÇÃO */}
        {/* ===================================================== */}
        {editMode && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Editar Informações</Text>

            <Text style={styles.label}>Nome</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="Seu nome"
                placeholderTextColor={dark ? "#72727D" : "#A0A0A0"}
                value={nome}
                onChangeText={setNome}
              />
            </View>

            <Text style={styles.label}>Idade</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="Ex: 30"
                placeholderTextColor={dark ? "#72727D" : "#A0A0A0"}
                keyboardType="numeric"
                value={idade}
                onChangeText={setIdade}
              />
            </View>

            <Text style={styles.label}>Altura (cm)</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="Ex: 175"
                placeholderTextColor={dark ? "#72727D" : "#A0A0A0"}
                keyboardType="numeric"
                value={altura}
                onChangeText={setAltura}
              />
            </View>

            <Text style={styles.label}>Peso (kg)</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="Ex: 65"
                placeholderTextColor={dark ? "#72727D" : "#A0A0A0"}
                keyboardType="numeric"
                value={peso}
                onChangeText={setPeso}
              />
            </View>

            <Text style={styles.label}>Objetivo</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="Ganhar massa, perder peso..."
                placeholderTextColor={dark ? "#72727D" : "#A0A0A0"}
                value={objetivo}
                onChangeText={setObjetivo}
              />
            </View>

            {/* Botão Salvar */}
            <Pressable
              style={[styles.primaryBtn, { marginTop: 20 }]}
              onPress={salvarPerfil}
              disabled={saving}
            >
              <LinearGradient
                colors={["#FF7A2F", "#FF4E1A"]}
                style={styles.primaryBtnGradient}
              >
                <Text style={styles.primaryBtnLabel}>
                  {saving ? "Salvando..." : "Salvar Alterações"}
                </Text>
              </LinearGradient>
            </Pressable>

            {/* Cancelar */}
            <Pressable
              style={[styles.primaryBtn, { marginTop: 12 }]}
              onPress={() => setEditMode(false)}
            >
              <LinearGradient
                colors={["#555", "#333"]}
                style={styles.primaryBtnGradient}
              >
                <Text style={styles.primaryBtnLabel}>Cancelar</Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}
        <View style={{ height: 50 }} />

      </ScrollView>
    </LinearGradient>
  );
}


// Componente auxiliar para exibir informações (também precisa de styles)
const InfoRow = ({ styles, label, value }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: styles.card.backgroundColor === '#181924' ? 'rgba(255,255,255,0.05)' : '#F0F0F0' }}>
    <Text style={[styles.label, { marginTop: 0, marginBottom: 0 }]}>{label}</Text>
    <Text style={[styles.welcome, { fontSize: 16, fontWeight: '600' }]}>{value || 'N/A'}</Text>
  </View>
);