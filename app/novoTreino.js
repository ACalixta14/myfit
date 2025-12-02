import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { addDoc, collection } from "firebase/firestore";
import { useContext, useState } from "react";
import {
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

export default function NovoTreino() {
  const { theme } = useContext(ThemeContext); // 💥 CHAVE: Obter tema
  const styles = getSharedStyles(theme); // 💥 CHAVE: Passar tema para estilos
  const dark = theme === "dark";

  const router = useRouter();

  const [nome, setNome] = useState("");
  const [duracao, setDuracao] = useState("");
  const [tipo, setTipo] = useState("");
  const [data, setData] = useState("");

  const salvarTreino = async () => {
    const user = auth.currentUser;

    if (!user) {
      Alert.alert("Erro", "Você precisa estar logado.");
      return;
    }

    if (!nome || !duracao || !tipo || !data) {
      Alert.alert("Atenção", "Preencha todos os campos!");
      return;
    }

    try {
      await addDoc(collection(db, "users", user.uid, "treinos"), {
        nome,
        duracao: parseInt(duracao), // Salvar como número
        tipo,
        data,
        criadoEm: new Date(),
      });

      // 🏁 Limpa os campos antes de sair
      setNome("");
      setDuracao("");
      setTipo("");
      setData("");

      Alert.alert("Sucesso", "Treino salvo com sucesso!");
      router.back(); // Volta para a tela anterior (Treinos)
    } catch (error) {
      Alert.alert("Erro", "Falha ao salvar treino.");
    }
  };
  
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
          <Text style={styles.welcome}>Novo Treino 💪</Text>
          <Text style={styles.subtitle}>Registre seu treino para acompanhar o progresso.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Nome</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Ex: Treino de Perna"
              placeholderTextColor={dark ? "#72727D" : "#A0A0A0"}
              value={nome}
              onChangeText={setNome}
            />
          </View>

          <Text style={styles.label}>Duração (min)</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Ex: 45"
              placeholderTextColor={dark ? "#72727D" : "#A0A0A0"}
              keyboardType="numeric"
              value={duracao}
              onChangeText={setDuracao}
            />
          </View>

          <Text style={styles.label}>Tipo</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Ex: Musculação"
              placeholderTextColor={dark ? "#72727D" : "#A0A0A0"}
              value={tipo}
              onChangeText={setTipo}
            />
          </View>

          <Text style={styles.label}>Data</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="DD/MM/AAAA"
              placeholderTextColor={dark ? "#72727D" : "#A0A0A0"}
              value={data}
              onChangeText={setData}
            />
          </View>

          <Pressable style={styles.primaryBtn} onPress={salvarTreino}>
            <LinearGradient
              colors={["#FF7A2F", "#FF4E1A"]}
              style={styles.primaryBtnGradient}
            >
              <Text style={styles.primaryBtnLabel}>Salvar Treino</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}