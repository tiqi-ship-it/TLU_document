#include <iostream>
#include <stdexcept>
using namespace std;

struct Nut {
    string elem;
    Nut* left;
    Nut* right;
};
typedef Nut* Cay;

struct Xau {
    int index;
    string* DS;
};

Cay khoitao() {
    return NULL;
}

Xau Khoitao(int n) {
    Xau S;
    S.index = 0;
    S.DS = new string[n + 1];
    return S;
}

void NhapX(Xau& s, string x) {
    s.index++;
    s.DS[s.index] = x;
}

void chen(Cay& T, Xau s, int i) {
    if (i <= s.index && s.DS[i] != "#") {
        T = new Nut();
        T->elem  = s.DS[i];
        T->left  = NULL;
        T->right = NULL;
        chen(T->left,  s, 2 * i);
        chen(T->right, s, 2 * i + 1);
    }
}

void xoaCay(Cay& T) {
    if (T != NULL) {
        xoaCay(T->left);
        xoaCay(T->right);
        delete T;
        T = NULL;
    }
}

void in(Cay T) {
    if (T != NULL) {
        cout << T->elem << " ";
        in(T->left);
        in(T->right);
    }
}

void duyet_LNR(Cay T) {
    if (T != NULL) {
        bool coNgoac = (T->left != NULL || T->right != NULL);
        if (coNgoac) cout << "(";
        duyet_LNR(T->left);
        cout << T->elem;
        duyet_LNR(T->right);
        if (coNgoac) cout << ")";
    }
}

bool ktratoantu(string x) {
    return (x == "+" || x == "-" || x == "*" || x == "/");
}

int hamchuyen(string s) {
    int res = 0, i = 0, am = 1;
    if (s[0] == '-'){
		am = -1;
		i++;
	}
    for (; i < (int)s.size(); i++)
        res = res * 10 + (s[i] - '0');
    return res * am;
}

int hamtinh(Cay T) {
    if (T == NULL) return 0;
    if (T->left == NULL && T->right == NULL) {
        return hamchuyen(T->elem);
    }

    int trai = hamtinh(T->left);
    int phai = hamtinh(T->right);

    if (T->elem == "+") return trai + phai;
    if (T->elem == "-") return trai - phai;
    if (T->elem == "*") return trai * phai;
    if (T->elem == "/") return trai / phai;
    
    return 0;
}

int main() {
    Cay T = khoitao();
    int n;

    cout << "Nhap n = "; cin >> n;
    cin.ignore();

    Xau s = Khoitao(n);
    for (int i = 1; i <= n; i++) {
        string x;
        cout << "Vi tri " << i << ": ";
        getline(cin, x);
        NhapX(s, x);
    }

    chen(T, s, 1);

    cout << "\nBieu thuc tien to: "; in(T); cout << endl;
    cout << "Bieu thuc trung to: "; duyet_LNR(T); cout << endl;

    /*
     *          +
     *       /      \
     *      5       * 
     *     / \     /   \
     *    #   #    7   -
     *   # #  # #  /    \
     *           3       8
     *  n = 15
     *  Nhap: 	 +  5  *  #  #  7  -  #  #  #  #  #  #  3  8
     *  (index): 1  2  3  4  5  6  7  8  9  10 11 12 13 14 15
     */
        int ketQua = hamtinh(T);
        cout << "Ket qua : " << ketQua << endl;

    xoaCay(T);
    delete[] s.DS;

    return 0;
}
