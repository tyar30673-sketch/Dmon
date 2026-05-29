import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  FlatList,
} from 'react-native';

interface Ticket {
  id: string;
  ticketNumber: string;
  buyerName: string;
  timestamp: number;
}

interface WinningNumbers {
  numbers: string[];
  timestamp: number;
}

const App = () => {
  const [activeTab, setActiveTab] = useState<'sell' | 'check'>('sell');
  const [ticketNumber, setTicketNumber] = useState('');
  const [buyerName, setBuyerName] = useState('');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [winningNumbers, setWinningNumbers] = useState('');
  const [matchResults, setMatchResults] = useState<Ticket[]>([]);

  // Load data from localStorage on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    try {
      const savedTickets = localStorage.getItem('tickets');
      const savedWinning = localStorage.getItem('winningNumbers');
      if (savedTickets) setTickets(JSON.parse(savedTickets));
      if (savedWinning) setWinningNumbers(JSON.parse(savedWinning).numbers.join(', '));
    } catch (e) {
      console.log('Error loading data');
    }
  };

  const saveTickets = (newTickets: Ticket[]) => {
    setTickets(newTickets);
    localStorage.setItem('tickets', JSON.stringify(newTickets));
  };

  const addTicket = () => {
    if (!ticketNumber.trim() || !buyerName.trim()) {
      Alert.alert('အချက်အလက်မပြည့်စုံ', 'ထီနံပါတ်နဲ့ ဝယ်သူနာမည် ရိုက်ထည့်ပါ');
      return;
    }

    const newTicket: Ticket = {
      id: Date.now().toString(),
      ticketNumber: ticketNumber.trim(),
      buyerName: buyerName.trim(),
      timestamp: Date.now(),
    };

    saveTickets([...tickets, newTicket]);
    setTicketNumber('');
    setBuyerName('');
    Alert.alert('အောင်မြင်', 'ထီမှတ်သားပြီးပါပြီ');
  };

  const checkWinning = () => {
    if (!winningNumbers.trim()) {
      Alert.alert('အချက်အလက်မပြည့်စုံ', 'ဆုမဲနံပါတ်များ ရိုက်ထည့်ပါ');
      return;
    }

    const winning = winningNumbers
      .split(',')
      .map((n) => n.trim())
      .filter((n) => n);

    localStorage.setItem(
      'winningNumbers',
      JSON.stringify({ numbers: winning, timestamp: Date.now() })
    );

    const matches = tickets.filter((ticket) =>
      winning.includes(ticket.ticketNumber.trim())
    );

    setMatchResults(matches);

    if (matches.length === 0) {
      Alert.alert('ရလဒ်', 'ပေါက်မဲ မရှိပါ');
    } else {
      Alert.alert(
        'ပေါက်မဲ',
        `${matches.length} ခု ပေါက်မဲရှိပါတယ်\n\nစုစုပေါင်း: ${matches.length} ခု`
      );
    }
  };

  const deleteTicket = (id: string) => {
    const updated = tickets.filter((t) => t.id !== id);
    saveTickets(updated);
    setMatchResults(matchResults.filter((t) => t.id !== id));
  };

  const renderTicket = ({ item }: { item: Ticket }) => (
    <View style={styles.ticketItem}>
      <View style={styles.ticketContent}>
        <Text style={styles.ticketNumber}>{item.ticketNumber}</Text>
        <Text style={styles.buyerName}>{item.buyerName}</Text>
      </View>
      <TouchableOpacity
        onPress={() => deleteTicket(item.id)}
        style={styles.deleteBtn}
      >
        <Text style={styles.deleteBtnText}>ဖျက်</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>ထောက်ပို့ထီ</Text>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'sell' && styles.activeTab]}
          onPress={() => {
            setActiveTab('sell');
            setMatchResults([]);
          }}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'sell' && styles.activeTabText,
            ]}
          >
            ထီရောင်းချ
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'check' && styles.activeTab]}
          onPress={() => setActiveTab('check')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'check' && styles.activeTabText,
            ]}
          >
            ဆုမဲစစ်
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>
        {activeTab === 'sell' ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ထီမှတ်သားခြင်း</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>ထီနံပါတ်</Text>
              <TextInput
                style={styles.input}
                placeholder="ထီနံပါတ် ရိုက်ထည့်ပါ"
                value={ticketNumber}
                onChangeText={setTicketNumber}
                placeholderTextColor="#ccc"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>ဝယ်သူနာမည်</Text>
              <TextInput
                style={styles.input}
                placeholder="ဝယ်သူနာမည် ရိုက်ထည့်ပါ"
                value={buyerName}
                onChangeText={setBuyerName}
                placeholderTextColor="#ccc"
              />
            </View>

            <TouchableOpacity style={styles.addBtn} onPress={addTicket}>
              <Text style={styles.addBtnText}>ထီမှတ်သားခြင်း</Text>
            </TouchableOpacity>

            <Text style={styles.listTitle}>
              မှတ်သားထားသော ထီများ ({tickets.length})
            </Text>
            <FlatList
              data={tickets}
              renderItem={renderTicket}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ဆုမဲစစ်ခြင်း</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>ဆုမဲနံပါတ်များ (ကော်မာဖြင့်ခွဲ)</Text>
              <TextInput
                style={[styles.input, styles.largeInput]}
                placeholder="ဆုမဲနံပါတ်များ ရိုက်ထည့်ပါ&#10;ဥပမာ: 001, 002, 003"
                value={winningNumbers}
                onChangeText={setWinningNumbers}
                placeholderTextColor="#ccc"
                multiline
              />
            </View>

            <TouchableOpacity style={styles.checkBtn} onPress={checkWinning}>
              <Text style={styles.checkBtnText}>ဆုမဲစစ်ခြင်း</Text>
            </TouchableOpacity>

            {matchResults.length > 0 && (
              <View style={styles.resultsContainer}>
                <Text style={styles.resultsTitle}>
                  ပေါက်မဲ - {matchResults.length} ခု
                </Text>
                <FlatList
                  data={matchResults}
                  renderItem={({ item }) => (
                    <View style={styles.winningTicket}>
                      <View style={styles.winningContent}>
                        <Text style={styles.winningNumber}>
                          {item.ticketNumber}
                        </Text>
                        <Text style={styles.winningBuyer}>{item.buyerName}</Text>
                      </View>
                    </View>
                  )}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                />
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    backgroundColor: '#d32f2f',
    paddingTop: 40,
    paddingBottom: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    borderBottomWidth: 2,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#d32f2f',
    backgroundColor: '#fff',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#d32f2f',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#333',
  },
  largeInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  addBtn: {
    backgroundColor: '#d32f2f',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkBtn: {
    backgroundColor: '#d32f2f',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  checkBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  ticketItem: {
    flexDirection: 'row',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#d32f2f',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketContent: {
    flex: 1,
  },
  ticketNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#d32f2f',
  },
  buyerName: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  deleteBtn: {
    backgroundColor: '#ff6b6b',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  deleteBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  resultsContainer: {
    backgroundColor: '#fff3e0',
    borderRadius: 8,
    padding: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#d32f2f',
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 12,
  },
  winningTicket: {
    backgroundColor: '#fff',
    borderRadius: 6,
    padding: 10,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#4caf50',
  },
  winningContent: {
    flex: 1,
  },
  winningNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4caf50',
  },
  winningBuyer: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
});

export default App;
