#include <bits/stdc++.h>
using namespace std;

int fibonacci1(int n);
int fibonacci2(int n);
void fibonacci3(int n,int f1, int &f2);
void fibonacci4(int n,int f1, int f2, int &s);


int main()
{
	int n;
	cout << "N = "; cin >> n;
	cout << "so fibonacci thu " << n << " la: " << fibonacci1(n);
	
	cout << "\nso fibonacci thu " << n << " la: " << fibonacci2(n);
	
	int fibonacci = 1;
	fibonacci3(n,0,fibonacci);
	cout << "\nso fibonacci thu " << n << " la: " << fibonacci;
	
	int s;
	fibonacci4(n,0,1,s);
	cout << "\nso fibonacci thu " << n << " la: " << s;
	return 0;
}

int fibonacci1(int n)
{
	if(n == 0) return 0;
	if(n == 1) return 1;
	
	int f1 = 0, f2 = 1, fn;
	for(int i = 2; i<=n;i++)
	{
		fn = f1 + f2;
		f1 = f2;
		f2 = fn;
	}
	
	return f2;
	//do phuc tap thuat toan: O(n) omega(n) theta(n)
}

int fibonacci2(int n)
{
	if(n == 0) return 0;
	if(n == 1) return 1;
	return fibonacci2(n-1) + fibonacci2(n-2);
	//do phuc tap thuat toan: O(2^n)
}

void fibonacci3(int n,int f1, int &f2)
{	
	int fn;
	for(int i = 2; i<=n;i++)
	{
		fn = f1 + f2;
		f1 = f2;
		f2 = fn;
	}
	//do phuc tap thuat toan: O(n) omega(n) theta(n)
}

void fibonacci4(int n,int f1, int f2, int &s)
{
	if(n == 0)
	{
		s = f1;
		return;
	}
	fibonacci4(n-1,f2,f1+f2,s);
	//do phuc tap thuat toan: O(n) omega(n) theta(n)
}
