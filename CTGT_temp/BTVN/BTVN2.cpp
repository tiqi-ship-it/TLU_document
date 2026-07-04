#include <bits/stdc++.h>
using namespace std;

int giaithua1(int n);
int giaithua2(int n);
void giaithua3(int n, int &s);
void giaithua4(int n, int &k);

int main()
{
	int n;
	cout << "N = "; cin >> n;
	
	cout << "Giai thua thu 1: " << giaithua1(n);
	cout << "\nGiai thua thu 2: " << giaithua2(n);
	
	int s = 1;
	giaithua3(n,s);
	cout << "\nGiai thua thu 3: " << s;
	
	int k = 1;
	giaithua4(n,k);
	cout << "\nGiai thua thu 4: " << k;
	return 0;
}

int giaithua1(int n)
{
	if(n == 0) return 1;
	return n *giaithua1(n-1);
	//do phuc tap thuat toan: O(n) omega(n) theta(n)
}

int giaithua2(int n)
{
	int s = 1;
	for(int i = 1; i<=n;i++)
		s*= i;
	return s;
	//do phuc tap thuat toan: O(n) omega(n) theta(n)
}

void giaithua3(int n, int &s)
{
	for(int i = 1; i<=n;i++)
		s*= i;
	//do phuc tap thuat toan: O(n) omega(n) theta(n)
}

void giaithua4(int n, int &k)
{
	if(n == 0) return;
	k *= n;
	giaithua4(n-1,k);
	//do phuc tap thuat toan: O(n) omega(n) theta(n)
}
