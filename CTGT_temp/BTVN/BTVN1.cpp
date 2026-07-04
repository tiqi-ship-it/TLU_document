#include <bits/stdc++.h>
using namespace std;

int tong1(int a, int b);
void tong2(int a, int b, int &sum);

int main()
{
	int a, b;
	int sum;
	cout << "a = "; cin >> a;
	cout << "b = "; cin >> b;
	
	cout << "tong1 = " << tong1(a,b);
	tong2(a,b,sum);
	cout << "\ntong2 = " << sum;
	return 0;
}

int tong1(int a, int b)
{
	int sum = a + b;
	return sum;
	//do phuc tap thuat toan: O(1) omega(1) theta(1)
}

void tong2(int a, int b, int &sum)
{
	sum  = a + b;
	//do phuc tap thuat toan: O(1) omega(1) theta(1)
}
