
#include <iostream>
using namespace std;

struct Nut{
	string elem;
	Nut *left;
	Nut *right;
};
typedef struct Nut * Cay;

struct Xau{
	int index;
	string *DS;
};

Cay khoitao()
{
	return NULL;
}

Xau Khoitao(int n)
{
	Xau S;
	S.index = 0;
	S.DS = new string[n+1];
	return S;
}

void NhapX(Xau &s,string x)
{
	s.index++;
	s.DS[s.index] = x;
}

void chen(Cay &T,Xau s, int i)
{
	if(i <= s.index)
	{
		T = new Nut();
		T->elem = s.DS[i];
		T->left = NULL;
		T->right = NULL;
		chen(T->left,s,2*i);
		chen(T->right,s,2*i+1);
	}
}

void in(Cay T)
{
	if(T!=NULL)
	{	
		cout << T->elem << " ";
		in(T->left);
		in(T->right);
	}
}

int main()
{
	Cay T = khoitao();
	Xau s;
	int n;
	cout << "Nhap n = "; cin >> n;
	cin.ignore();
	s = Khoitao(n);
	for(int i = 1 ; i <= n;i++)
	{
		string x;
		getline(cin,x);
		NhapX(s,x);
	}
	chen(T,s,1);
	
	cout << "\nCay sau khi duyet giua (In-order): ";
    in(T);
    cout << endl;
	return 0;
}
