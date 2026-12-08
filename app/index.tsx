import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { supabase } from "../lib/supabase";

type Kopi = {
  id: number;
  nama: string;
  asal_daerah: string;
  harga: number;
  created_at: string;
};

export default function Index() {
  const [daftarKopi, setDaftarKopi] = useState<Kopi[]>([]);
  const [loading, setLoading] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);

  const [nama, setNama] = useState("");
  const [asalDaerah, setAsalDaerah] = useState("");
  const [harga, setHarga] = useState("");
  const [editId, setEditId] = useState<number | null>(null);

  const tampilPesan = (judul: string, pesan: string) => {
    if (Platform.OS === "web") {
      window.alert(`${judul}: ${pesan}`);
    } else {
      Alert.alert(judul, pesan);
    }
  };

  const ambilDataKopi = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("kopi")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      tampilPesan("Gagal memuat data", error.message);
    } else {
      setDaftarKopi(data ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    ambilDataKopi();
  }, []);

  const resetForm = () => {
    setNama("");
    setAsalDaerah("");
    setHarga("");
    setEditId(null);
  };

  const simpanKopi = async () => {
    const hargaAngka = Number(harga.replace(/\D/g, ""));
    if (
      !nama.trim() ||
      !asalDaerah.trim() ||
      Number.isNaN(hargaAngka) ||
      hargaAngka < 0
    ) {
      tampilPesan(
        "Input belum valid",
        "Isi nama kopi, asal daerah, dan harga angka (>= 0).",
      );
      return;
    }

    setMenyimpan(true);

    if (editId !== null) {
      const { error } = await supabase
        .from("kopi")
        .update({
          nama: nama.trim(),
          asal_daerah: asalDaerah.trim(),
          harga: hargaAngka,
        })
        .eq("id", editId);

      setMenyimpan(false);
      if (error) {
        tampilPesan("Gagal mengubah data", error.message);
        return;
      }
      resetForm();
      await ambilDataKopi();
    } else {
      const { error } = await supabase.from("kopi").insert({
        nama: nama.trim(),
        asal_daerah: asalDaerah.trim(),
        harga: hargaAngka,
      });

      setMenyimpan(false);
      if (error) {
        tampilPesan("Gagal menambah data", error.message);
        return;
      }
      resetForm();
      await ambilDataKopi();
    }
  };

  const mulaiEdit = (item: Kopi) => {
    setEditId(item.id);
    setNama(item.nama);
    setAsalDaerah(item.asal_daerah);
    setHarga(String(item.harga));
  };

  const hapusKopi = async (id: number) => {
    const { error } = await supabase.from("kopi").delete().eq("id", id);
    if (error) {
      tampilPesan("Gagal menghapus data", error.message);
      return;
    }
    if (editId === id) {
      resetForm();
    }
    await ambilDataKopi();
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.judul}>Katalog Kopi Aceh</Text>

      <View style={styles.formBox}>
        <Text style={styles.labelForm}>
          {editId !== null ? `Edit Kopi #${editId}` : "Tambah Kopi Baru"}
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Nama kopi (mis. Arabika Gayo)"
          value={nama}
          onChangeText={setNama}
        />
        <TextInput
          style={styles.input}
          placeholder="Asal daerah (mis. Aceh Tengah)"
          value={asalDaerah}
          onChangeText={setAsalDaerah}
        />
        <TextInput
          style={styles.input}
          placeholder="Harga (mis. 85000)"
          keyboardType="numeric"
          value={harga}
          onChangeText={setHarga}
        />

        <View style={styles.aksiForm}>
          <Pressable
            style={styles.btnUtama}
            onPress={simpanKopi}
            disabled={menyimpan}
          >
            <Text style={styles.btnText}>
              {menyimpan
                ? "Menyimpan..."
                : editId !== null
                  ? "Update"
                  : "Simpan"}
            </Text>
          </Pressable>
          {editId !== null && (
            <Pressable style={styles.btnBatal} onPress={resetForm}>
              <Text style={styles.btnText}>Batal</Text>
            </Pressable>
          )}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={daftarKopi}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingBottom: 32 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={{ flex: 1 }}>
                <Text style={styles.namaKopi}>{item.nama}</Text>
                <Text style={styles.metaKopi}>{item.asal_daerah}</Text>
                <Text style={styles.hargaKopi}>
                  Rp {item.harga.toLocaleString("id-ID")}
                </Text>
              </View>
              <View style={styles.aksiCard}>
                <Pressable
                  style={styles.btnEdit}
                  onPress={() => mulaiEdit(item)}
                >
                  <Text style={styles.btnText}>Edit</Text>
                </Pressable>
                <Pressable
                  style={styles.btnHapus}
                  onPress={() => hapusKopi(item.id)}
                >
                  <Text style={styles.btnText}>Hapus</Text>
                </Pressable>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f4ef",
    padding: 16,
  },
  judul: {
    fontSize: 22,
    fontWeight: "700",
    color: "#2b1d14",
    marginBottom: 12,
  },
  formBox: {
    backgroundColor: "#ffffff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
    gap: 8,
  },
  labelForm: {
    fontSize: 15,
    fontWeight: "600",
    color: "#2b1d14",
  },
  input: {
    borderWidth: 1,
    borderColor: "#d6cfc7",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
  aksiForm: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  btnUtama: {
    backgroundColor: "#6f4e37",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  btnBatal: {
    backgroundColor: "#8c857b",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  btnEdit: {
    backgroundColor: "#2563eb",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  btnHapus: {
    backgroundColor: "#dc2626",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  btnText: {
    color: "#ffffff",
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#ffffff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  namaKopi: {
    fontSize: 16,
    fontWeight: "700",
    color: "#2b1d14",
  },
  metaKopi: {
    fontSize: 13,
    color: "#6b5e53",
    marginTop: 2,
  },
  hargaKopi: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6f4e37",
    marginTop: 4,
  },
  aksiCard: {
    flexDirection: "row",
    gap: 6,
  },
});
