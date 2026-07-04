 #include <bits/stdc++.h>
using namespace std;

long long giaiThua(int n);
int C1(int n);
int C2(int n);
void C3(int n,int &ans);
void C4(int n,int &res);

int main()
{
	int n;
	cout << "N = "; cin >> n;
	cout << "So catalan la: " << C1(n);
	
	cout << "\nSo catalan la: " << C2(n);
	
	int ans;
	C3(n,ans);
	cout << "\nSo catalan la: " << ans; 
	
	int res;
	C4(n,res);
	cout << "\nSo catalan la: " << res;
	return 0;
}

long long giaiThua(int n)
{
    long long gt = 1;
    for (int i = 2; i <= n; i++)
        gt *= i;
    return gt;
}

int C1(int n)
{
    return giaiThua(2 * n) / (giaiThua(n + 1) * giaiThua(n));
    //do phuc tap thuat toan: O(n) omega(n) theta(n)
}

int C2(int n)
{
	if(n == 0|| n == 1) return 1;
	
	int res = 0;
	for(int i = 0;i < n;i++)
		res += C2(i) * C2(n-i-1); 
	return res;
	//do phuc tap thuat toan: O(3^n)
}

void C3(int n, int &ans)
{
	ans = giaiThua(2 * n) / (giaiThua(n + 1) * giaiThua(n));
	//do phuc tap thuat toan: O(n) omega(n) theta(n)
}

void C4(int n, int &res)
{
    if (n == 0 || n == 1)
	{
        res = 1;
        return;
    }

    res = 0;
    for (int i = 0; i < n; i++)
	{
        int left = 0, right = 0;
        C4(i, left);
        C4(n - 1 - i, right);
        res += left * right;
    }
    //do phuc tap thuat toan: O(3^n)
}


