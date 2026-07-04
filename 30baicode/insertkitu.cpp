#include <iostream>
#include <string>
using namespace std;

int main() {
    string n,s;
    cout << "Nhap W = ";
    getline(cin,n);
    cout << "Nhap S = ";
    cin >> s;
    int p;cout << "P = ";cin >>p;
    int q;cout << "Q = ";cin >>q;
    int len = n.length();
    if (p > len || q > len) return 0;

    if (p < q) {
        n.insert(p, s);
        n.insert(q + s.length(), s);
    } else {
        n.insert(q, s);
        n.insert(p+ s.length(), s);
    }

    cout << "Ket qua: " << n;
    return 0;
}

