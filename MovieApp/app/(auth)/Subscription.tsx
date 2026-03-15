import { Subscription } from "@/models/Subscription";
import React, { useEffect, useState } from "react";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { subscriptionApi } from "../../api/subscriptionApi";

export default function VipSubscriptionScreen() {
  const [selectedTab, setSelectedTab] = useState<"monthly" | "yearly">("monthly");
  const [vipData, setVipData] = useState<{ monthly: Subscription[]; yearly: Subscription[] }>({
    monthly: [],
    yearly: [],
  });

  useEffect(() => {
    subscriptionApi.getAll()
      .then(data => setVipData(data))
      .catch(err => console.log(err));
  }, []);

  const handleTabPress = (tab: "monthly" | "yearly") => setSelectedTab(tab);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>VIP Premium</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === "monthly" && styles.activeTab]}
          onPress={() => handleTabPress("monthly")}
        >
          <Text style={[styles.tabText, selectedTab === "monthly" && styles.activeTabText]}>
            Hàng tháng
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === "yearly" && styles.activeTab]}
          onPress={() => handleTabPress("yearly")}
        >
          <Text style={[styles.tabText, selectedTab === "yearly" && styles.activeTabText]}>
            Hàng năm
          </Text>
        </TouchableOpacity>
      </View>

      {/* VIP Packages */}
      {vipData[selectedTab]?.map((pkg, i) => (
        <View key={pkg.SubscriptionId} style={styles.package}>
          {selectedTab === "yearly" && i === 0 && (
            <View style={styles.bestDealBadge}>
              <Text style={styles.bestDealText}>Ưu đãi tốt nhất</Text>
            </View>
          )}

          <Image
            source={require("../../assets/images/logo_n.png")}
            style={styles.packageImage}
          />

          <Text style={styles.packageName}>{pkg.Name}</Text>
            <Text style={styles.packagePrice}>
            ₫{pkg.Price ? pkg.Price.toLocaleString() : "0"} / {selectedTab === "monthly" ? "tháng" : "năm"}
            </Text>


          <View style={styles.packageFeatures}>
            {pkg.Description.split(", ").map((f, idx) => (
              <Text key={idx} style={styles.feature}>
                ✔ {f}
              </Text>
            ))}
          </View>

          <TouchableOpacity style={styles.subscribeButton}>
            <Text style={styles.subscribeText}>
              {selectedTab === "monthly" ? "Đăng ký VIP hàng tháng" : "Đăng ký VIP hàng năm"}
            </Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0c0c0c" },
  header: { alignItems: "center", marginBottom: 16 },
  title: { fontSize: 22, fontWeight: "bold", color: "#FF8C00", marginTop: 8 },
  tabs: { flexDirection: "row", justifyContent: "center", marginVertical: 16, gap: 8 },
  tab: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: "#222" },
  activeTab: { backgroundColor: "#FF8C00" },
  tabText: { color: "#fff", fontWeight: "bold" },
  activeTabText: { color: "#0c0c0c" },

  package: { backgroundColor: "#222", borderRadius: 16, padding: 16, alignItems: "center", marginBottom: 16 },
  bestDealBadge: { position: "absolute", top: -10, backgroundColor: "#FF8C00", paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  bestDealText: { color: "#0c0c0c", fontWeight: "bold", fontSize: 12 },
  packageImage: { width: 80, height: 80, marginVertical: 12 },
  packageName: { fontSize: 18, fontWeight: "bold", color: "#fff" },
  packagePrice: { fontSize: 16, fontWeight: "bold", color: "#fff", marginVertical: 8 },
  packageFeatures: { marginTop: 8, alignSelf: "flex-start" },
  feature: { color: "#ccc", fontSize: 14, marginVertical: 2 },
  subscribeButton: { backgroundColor: "#FF8C00", paddingVertical: 14, borderRadius: 12, alignItems: "center", marginTop: 8 },
  subscribeText: { color: "#0c0c0c", fontWeight: "bold", fontSize: 16 },
});
