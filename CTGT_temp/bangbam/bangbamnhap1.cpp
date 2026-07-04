#include <bits/stdc++.h>
using namespace std;

struct muc
{
    string ta;
    string tv;
};

struct tudien
{
    muc *table;
    int tablesize;
    bool *trong;
};

string inthuong(string s) {
    string ketQua = "";
    for (int i = 0; i < (int)s.length(); i++) {
        ketQua += tolower(s[i]);
    }
    return ketQua;
}

int bangbam(string ta, int tablesize)
{
    int hash = 0;
    string p = inthuong(ta);
    for(int i = 0; i < (int)p.size();i++)
        hash += p[i];
    
    return hash % tablesize;
}

void khoiTao(tudien & td, int size = 101)
{
	td.tablesize = size;
    td.table = new muc[size];
    td.trong = new bool[size];
    
    for (int i = 0; i < size; i++) {
        td.trong[i] = true;
    }
}

void huyTD(tudien &td)
{
	delete[] td.table;
	delete[] td.trong;
    td.tablesize = 0;
}

int somuc(tudien & td)
{
    int count = 0;
    for (int i = 0; i < td.tablesize; i++)
        if (!td.trong[i])
            count++;
    return count;
}

bool updatenghia(tudien &td, string ta, string newword)
{
	string key = inthuong(ta);
	int vt = bangbam(ta,td.tablesize);
	
	int i = vt;
	do{
		if(!td.trong[i] && inthuong(td.table[i].ta) == key)
		{
			td.table[i].tv = newword;
			return true;
		}
		i=(i+1) %td.tablesize;
	}while(i!=vt);
	
	return false;
}

void chenMucTu(tudien &td,muc m)
{
    string key = inthuong(m.ta);
	int vt = bangbam(m.ta,td.tablesize);
	
	int i = vt;
    do{
        if (!td.trong[i] && inthuong(td.table[i].ta) == key)
        {
            cout << "[Canh bao] Tu \"" << m.ta
                 << "\" da ton tai trong tu dien. Bo qua chen." << endl;
            return;
        }
        if (td.trong[i])
            break;
        i = (i + 1) % td.tablesize;
    }while(i != vt);

    int vitri = bangbam(m.ta, td.tablesize);
    int j = vitri;
    do
    {
        if (td.trong[j])
        {
            td.table[j] = m;
            td.trong[j] = false;
            return;
        }
        j = (j + 1) % td.tablesize;
    } while (j != vitri);
 
    cout << "[Loi] Tu dien day, khong the chen them." << endl;
}

string nghiatv(tudien & td, string ta)
{
    // Yeu cau 5: Khong phan biet hoa/thuong
    string key = inthuong(ta);
    int vt = bangbam(ta, td.tablesize);
 
    int i = vt;
    do
    {
        if (td.trong[i])
            break;
        if (inthuong(td.table[i].ta) == key)
            return td.table[i].tv;
        i = (i + 1) % td.tablesize;
    } while (i != vt);
 
    return "";
}


int main()
{
    tudien td;
    khoiTao(td);

    muc m1, m2, m3;
    m1.ta = "computer";
    m1.tv = "may tinh";
    m2.ta = "memory";
    m2.tv = "bo nho";
    m3.ta = "hard disk";
    m3.tv = "dia cung";

    chenMucTu(td, m1);
    chenMucTu (td, m2);
    chenMucTu (td, m3);

    string TA, nghiaTV;

    cout << "Nhap tu tieng Anh: ";
    getline(cin, TA);
    nghiaTV = nghiatv(td, TA);

    if (nghiaTV == "")
    cout << "Tu vua nhap khong co trong tu dien" << endl;
    else
    {
        cout << "Nghia cua tu vua nhap la: " << nghiaTV << endl;
        if(TA == "memory")
        {
            if(updatenghia(td, "memory", "bo nho ram"))
            {
                cout << "Cap nhat thanh cong!" << endl;
                cout << "Nghia moi: " << nghiatv(td, "memory") << endl;
            }
        }
    }

    huyTD(td);
    return 0;
}

