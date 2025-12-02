import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useContext } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
  StyleSheet, 
  Switch, // Componente para o toggle de tema
} from "react-native";
import { Ionicons } from "@expo/vector-icons"; 
import { AuthContext } from "./AuthContext";
import { getSharedStyles } from "./styles";
import { ThemeContext } from "./ThemeContext";


// -------------------------------------------------------------------
// Componente Auxiliar para um Item de Definição (Reutilizável)
// -------------------------------------------------------------------
const SettingItem = ({ styles, label, iconName, value, onPress, isSwitch, switchValue, onSwitchChange, isDestructive }) => {
  // Cores de ícones
  const iconColor = isDestructive ? '#DC3545' : '#FF7A2F';
  // Cores de texto
  const labelColor = isDestructive ? '#DC3545' : styles.settingItemLabel?.color || styles.welcome.color; 
  
  return (
    <Pressable 
        onPress={onPress || (isSwitch ? onSwitchChange : null)} 
        disabled={isSwitch && !onPress} 
        // 💥 USAR estilos locais (styles.settingItemRow)
        style={styles.settingItemRow} 
    >
      <Ionicons 
        name={iconName} 
        size={22} 
        color={iconColor}
        style={styles.settingItemIcon} 
      />
      <View style={styles.settingItemTextContainer}>
        <Text style={[styles.settingItemLabel, { color: labelColor }]}>{label}</Text>
        {value && <Text style={styles.settingItemValue}>{value}</Text>}
      </View>
      
      {isSwitch ? (
        <Switch 
          trackColor={{ false: styles.switchTrackFalse.color, true: "#FF7A2F" }}
          thumbColor={styles.switchThumb.color}
          onValueChange={onSwitchChange}
          value={switchValue}
        />
      ) : (
        // Flecha de navegação
        <Ionicons name="chevron-forward-outline" size={20} color={styles.chevron.color} />
      )}
    </Pressable>
  );
};


export default function Definicoes() {
  const router = useRouter();
  const { toggleTheme, theme } = useContext(ThemeContext);
  const { signOutUser } = useContext(AuthContext);

  // 1. Obtém estilos compartilhados
  const stylesShared = getSharedStyles(theme);
  // 2. Obtém estilos específicos desta tela
  const stylesLocal = getLocalStyles(theme);

  // Combina os estilos para passar ao SettingItem (evita quebra)
  const styles = {...stylesShared, ...stylesLocal};


  const handleLogout = async () => {
    try {
      await signOutUser();
      Alert.alert("Sessão terminada!", "Você saiu da conta.");
      router.replace("/index"); // Volta para a tela inicial
    } catch (e) {
      Alert.alert("Erro", "Não foi possível sair.");
    }
  };
  
  const handleGoToAbout = () => {
      Alert.alert("Ação", "Abrir tela Sobre o App (Implementar Rota)");
  };
  
  // Cores do Gradiente de Fundo (Escuro ou Claro)
  const gradientColors = theme === "dark" 
    ? ["#050509", "#121219", "#181924"] 
    : ["#F9F9F9", "#FFFFFF", "#FFFFFF"];
  
  // Estilo da StatusBar (Ajusta a cor dos ícones do sistema)
  const statusBarStyle = theme === "dark" ? "light-content" : "dark-content";


  return (
    <LinearGradient
      colors={gradientColors}
      style={stylesShared.root} // Usar estilo base para fundo
    >
      <StatusBar barStyle={statusBarStyle} /> 
      
      <ScrollView contentContainerStyle={stylesShared.scrollContent}>
        
        {/* HEADER CENTRALIZADO E DESTAQUE */}
        <View style={stylesLocal.headerContainer}>
          <Ionicons name="settings-outline" size={30} color="#FF7A2F" />
          <Text style={[stylesShared.welcome, { marginTop: 8, fontSize: 28 }]}>
            Definições
          </Text>
          <Text style={stylesShared.subtitle}>
            Gerencie suas preferências.
          </Text>
        </View>

        {/* ========================================================= */}
        {/* CARTÃO DE PREFERÊNCIAS DE TEMA/APARÊNCIA */}
        {/* ========================================================= */}
        <View style={stylesShared.card}>
          <Text style={[stylesShared.cardTitle, stylesLocal.cardHeaderTitle]}>
            APARÊNCIA
          </Text>
          
          <SettingItem 
            styles={styles} // Passa estilos combinados
            label={`Tema Atual: ${theme === 'dark' ? 'Escuro' : 'Claro'}`}
            iconName="color-palette-outline"
            isSwitch={true}
            switchValue={theme === 'dark'}
            onSwitchChange={toggleTheme}
          />
        </View>
        
        {/* ========================================================= */}
        {/* CARTÃO DE CONTA E OUTROS */}
        {/* ========================================================= */}
        <View style={[stylesShared.card, { marginTop: 20 }]}>
          <Text style={[stylesShared.cardTitle, stylesLocal.cardHeaderTitle]}>
            CONTA E GERAL
          </Text>
          
          <SettingItem 
            styles={styles}
            label="Notificações"
            iconName="notifications-outline"
            onPress={() => Alert.alert("Ação", "Navegar para Notificações")}
          />

          <SettingItem 
            styles={styles}
            label="Sobre o App"
            iconName="information-circle-outline"
            onPress={handleGoToAbout}
            value="Versão 1.0.0"
          />
          
          {/* Opção Sair da Conta (Ação Destrutiva/Importante) */}
          <SettingItem 
            styles={styles}
            label="Sair da Conta"
            iconName="log-out-outline"
            onPress={handleLogout}
            isDestructive={true} // Aplica o estilo de perigo
          />

        </View>
        
        <View style={{ height: 50 }} />
      </ScrollView>
    </LinearGradient>
  );
}

// -----------------------------------------------------
// 🎨 ESTILOS ESPECÍFICOS PARA DEFINIÇÕES (Tema-Aware)
// -----------------------------------------------------
const getLocalStyles = (theme) => StyleSheet.create({
  headerContainer: {
    alignItems: 'center',
    marginBottom: 25,
  },
  cardHeaderTitle: {
    color: '#FF7A2F', 
    textAlign: 'center',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : '#E0E0E0',
    paddingBottom: 8,
  },
  
  // Linhas de Definição (Base para SettingItem)
  settingItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : '#F0F0F0',
  },
  settingItemIcon: {
    marginRight: 15,
  },
  settingItemTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  settingItemLabel: {
    color: theme === 'dark' ? '#FFF' : '#000', 
    fontSize: 16,
    fontWeight: '500',
  },
  settingItemValue: {
    color: theme === 'dark' ? '#9C9CAF' : '#555', 
    fontSize: 12,
  },
  chevron: {
    color: theme === 'dark' ? '#9C9CAF' : '#555', 
  },
  // Cores do componente Switch para os dois temas
  switchTrackFalse: {
    color: theme === 'dark' ? "#767577" : "#E0E0E0",
  },
  switchThumb: {
    color: "#F4F3F4", 
  }
});